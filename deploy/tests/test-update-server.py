#!/usr/bin/env python3
"""Isolated Linux integration checks. Keeps every fixture and log for review.

Run with --script /path/update-server.sh --root /an/unused/test-output-directory.
Only mock PM2 processes created by this test are stopped; no production service is used.
"""

import argparse
import hashlib
import io
import json
import os
from pathlib import Path
import signal
import subprocess
import sys
import tarfile
import unittest


MOCK_COMMON = r'''
import json, os, pathlib, signal, subprocess, sys
case = pathlib.Path(os.environ["FEELCURVE_TEST_CASE"])
state_path = case / "state.json"
def read_state():
    return json.loads(state_path.read_text())
def write_state(state):
    state_path.write_text(json.dumps(state))
def event(value):
    with (case / "events.log").open("a") as stream:
        stream.write(value + "\n")
def build_id():
    return (case / "opt/feelcurve/packages/web/.next/BUILD_ID").read_text().strip()
'''

PM2_MOCK = MOCK_COMMON + r'''
command = sys.argv[1]
event("pm2 " + command)
state = read_state()
current = case / "opt/feelcurve"
mode = os.environ.get("FEELCURVE_TEST_MODE", "success")
if command == "jlist":
    print(json.dumps([{"name": "feelcurve-web", "pid": state["pid"], "pm2_env": {
        "status": state["status"],
        "pm_cwd": str(current / "packages/web"),
        "pm_exec_path": str(current / "node_modules/next/dist/bin/next")}}]))
elif command == "stop":
    if state["status"] == "online":
        try:
            os.kill(state["pid"], signal.SIGTERM)
        except ProcessLookupError:
            pass
    state["status"] = "stopped"
    write_state(state)
elif command == "restart":
    if mode == "restart-fail" and build_id() == "new-build" and not state.get("restart_failed"):
        state["restart_failed"] = True
        write_state(state)
        sys.exit(31)
    process = subprocess.Popen([sys.executable, "-c", "import time;time.sleep(600)"],
        cwd=current / "packages/web", stdin=subprocess.DEVNULL,
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
    state["pid"] = process.pid
    state["pids"].append(process.pid)
    state["status"] = "online"
    write_state(state)
elif command == "save":
    if mode == "save-fail" and build_id() == "new-build" and not state.get("save_failed"):
        state["save_failed"] = True
        write_state(state)
        sys.exit(32)
    state["saved_build"] = build_id()
    write_state(state)
else:
    sys.exit("Unsupported mock PM2 command")
'''

NPM_MOCK = MOCK_COMMON + r'''
mode = os.environ.get("FEELCURVE_TEST_MODE", "success")
event("npm " + " ".join(sys.argv[1:]))
if sys.argv[1] == "ci" and mode == "ci-fail":
    sys.exit(33)
if sys.argv[1:3] == ["run", "build:web"]:
    if mode == "build-fail":
        sys.exit(34)
    build = pathlib.Path.cwd() / "packages/web/.next/BUILD_ID"
    build.parent.mkdir(parents=True, exist_ok=True)
    build.write_text("new-build")
'''

CURL_MOCK = MOCK_COMMON + r'''
event("curl " + sys.argv[-1])
mode = os.environ.get("FEELCURVE_TEST_MODE", "success")
if mode == "health-fail" and build_id() == "new-build":
    sys.exit(22)
sys.exit(0)
'''

NODE_MOCK = MOCK_COMMON + r'''
if len(sys.argv) > 1 and sys.argv[1] == "-e":
    payload = json.load(sys.stdin)
    root = pathlib.Path(sys.argv[-1]).resolve()
    app = next((item for item in payload if item.get("name") == "feelcurve-web"), None)
    if app is None or app["pm2_env"].get("status") != "online":
        sys.exit(1)
    if app["pm2_env"].get("pm_cwd") != str(root / "packages/web"):
        sys.exit(1)
    pid = int(app["pid"])
    if pathlib.Path(f"/proc/{pid}/cwd").resolve() != root / "packages/web":
        sys.exit(1)
    print(pid)
else:
    root = pathlib.Path(sys.argv[-1])
    config = (root / "deploy/ecosystem.config.cjs").read_text()
    required = [
        'name: "feelcurve-web"',
        'path.join(__dirname, "..", "packages", "web")',
        'path.join(__dirname, "..", "node_modules", "next", "dist", "bin", "next")',
        'args: ["start", "--hostname", "127.0.0.1", "--port", "3000"]',
        'instances: 1',
        'exec_mode: "fork"',
    ]
    if any(fragment not in config for fragment in required):
        print("[FeelCurve] PM2 configuration must keep the existing application, paths, and port.", file=sys.stderr)
        sys.exit(1)
'''

SYSTEMD_RUN_MOCK = MOCK_COMMON + r'''
event("systemd-run " + " ".join(sys.argv[1:]))
try:
    command_index = sys.argv.index("env")
except ValueError:
    sys.exit("Missing env command")
command = sys.argv[command_index + 1:]
child_env = os.environ.copy()
while command and "=" in command[0]:
    key, value = command.pop(0).split("=", 1)
    child_env[key] = value
os.execvpe(command[0], command, child_env)
'''


class ServerUpdateTests(unittest.TestCase):
    output_root = None
    script = None
    config_bytes = None

    def setUp(self):
        self.case = self.output_root / self._testMethodName
        self.case.mkdir()
        self.deploy_root = self.case / "opt"
        self.deploy_root.mkdir()
        self.upload_root = self.case / "uploads"
        self.upload_root.mkdir()
        self.current = self.deploy_root / "feelcurve"
        (self.current / "deploy").mkdir(parents=True)
        (self.current / "deploy/ecosystem.config.cjs").write_bytes(self.config_bytes)
        (self.current / "packages/web/.next").mkdir(parents=True)
        (self.current / "packages/web/.next/BUILD_ID").write_text("old-build")
        (self.current / "packages/web/source.ts").write_text("old source")
        self.bin = self.case / "bin"
        self.bin.mkdir()
        for name, body in {"pm2": PM2_MOCK, "npm": NPM_MOCK, "curl": CURL_MOCK, "node": NODE_MOCK,
                           "systemd-run": SYSTEMD_RUN_MOCK,
                           "sleep": "import sys; sys.exit(0)\n"}.items():
            executable = self.bin / name
            executable.write_text("#!/usr/bin/env python3\n" + body)
            executable.chmod(0o755)
        self.old_process = subprocess.Popen(
            [sys.executable, "-c", "import time;time.sleep(600)"],
            cwd=self.current / "packages/web", stdin=subprocess.DEVNULL,
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        (self.case / "state.json").write_text(json.dumps({
            "pid": self.old_process.pid, "pids": [self.old_process.pid], "status": "online"}))
        self.release_id = "20261229-120000-a1b2c3d4"
        upload = self.upload_root / self.release_id
        upload.mkdir()
        self.archive = upload / "source.tar.gz"
        self.make_archive()

    def tearDown(self):
        # Explicitly terminate only mock PIDs created by this fixture. Files are retained.
        state = json.loads((self.case / "state.json").read_text())
        for pid in state["pids"]:
            try:
                os.kill(pid, signal.SIGTERM)
            except ProcessLookupError:
                pass
        self.old_process.wait(timeout=5)

    def make_archive(self, extra=None, artifact=False):
        files = {
            "package.json": b"{}", "package-lock.json": b"{}",
            "packages/web/package.json": b"{}",
            "packages/web/source.ts": b"new source",
            "deploy/ecosystem.config.cjs": self.config_bytes,
            "deploy/update-server.sh": self.script.read_bytes(),
        }
        if artifact:
            files.update({
                "packages/web/.next/BUILD_ID": b"new-build",
                "packages/web/.next/required-server-files.json": b"{}",
                "packages/web/.next/server/app.js": b"// server",
                "packages/web/.next/static/chunk.js": b"// static",
                "node_modules/next/dist/bin/next": b"#!/usr/bin/env node\n",
                "node_modules/next/package.json": b'{"name":"next"}',
                "node_modules/runtime-package/dist/index.js": b"// dist",
            })
        with tarfile.open(self.archive, "w:gz") as archive:
            for name, contents in files.items():
                member = tarfile.TarInfo(name)
                member.size = len(contents)
                member.mode = 0o755 if name == "node_modules/next/dist/bin/next" else 0o644
                archive.addfile(member, io.BytesIO(contents))
            if extra is not None:
                archive.addfile(extra, io.BytesIO(b"x") if extra.isfile() else None)

    def run_update(self, mode="success", wrong_sha=False, build_mode=None):
        env = os.environ.copy()
        env.update({
            "PATH": str(self.bin) + os.pathsep + env["PATH"],
            "FEELCURVE_TEST_CASE": str(self.case),
            "FEELCURVE_TEST_MODE": mode,
            "FEELCURVE_DEPLOY_ROOT": str(self.deploy_root),
            "FEELCURVE_UPLOAD_ROOT": str(self.upload_root),
        })
        digest = "0" * 64 if wrong_sha else hashlib.sha256(self.archive.read_bytes()).hexdigest()
        command = ["bash", str(self.script), str(self.archive), self.release_id, digest]
        if build_mode is not None:
            command.append(build_mode)
        result = subprocess.run(command,
            env=env, text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=45)
        (self.case / "result.log").write_text(result.stdout)
        return result

    def events(self):
        path = self.case / "events.log"
        return path.read_text() if path.exists() else ""

    def assert_old_preserved(self):
        self.assertEqual((self.current / "packages/web/.next/BUILD_ID").read_text(), "old-build")
        self.assertEqual((self.current / "packages/web/source.ts").read_text(), "old source")
        self.assertEqual(json.loads((self.case / "state.json").read_text())["status"], "online")

    def test_success(self):
        result = self.run_update()
        self.assertEqual(result.returncode, 0, result.stdout)
        self.assertEqual((self.current / "packages/web/.next/BUILD_ID").read_text(), "new-build")
        backup = self.deploy_root / ("feelcurve-backup-" + self.release_id)
        self.assertEqual((backup / "packages/web/source.ts").read_text(), "old source")
        self.assertEqual(json.loads((self.case / "state.json").read_text())["saved_build"], "new-build")

    def test_artifact_success_skips_server_install_and_build(self):
        self.make_archive(artifact=True)
        result = self.run_update(build_mode="artifact")
        self.assertEqual(result.returncode, 0, result.stdout)
        self.assertEqual((self.current / "packages/web/.next/BUILD_ID").read_text(), "new-build")
        self.assertTrue((self.current / "node_modules/runtime-package/dist/index.js").is_file())
        self.assertIn("No npm install or build is run on the server", result.stdout)
        self.assertNotIn("npm ", self.events())
        self.assertNotIn("systemd-run", self.events())
        self.assertEqual(json.loads((self.case / "state.json").read_text())["saved_build"], "new-build")

    def test_artifact_missing_runtime_keeps_old_site(self):
        self.make_archive(artifact=True)
        # Remove the bundled Next runtime from the archive.
        with tarfile.open(self.archive, "r:gz") as source:
            members = [(m, source.extractfile(m).read() if m.isfile() else None) for m in source.getmembers()]
        with tarfile.open(self.archive, "w:gz") as archive:
            for member, contents in members:
                if member.name == "node_modules/next/dist/bin/next":
                    continue
                archive.addfile(member, io.BytesIO(contents) if contents is not None else None)
        result = self.run_update(build_mode="artifact")
        self.assertNotEqual(result.returncode, 0)
        self.assert_old_preserved()
        self.assertNotIn("npm ", self.events())
        self.assertNotIn("pm2 stop", self.events())

    def test_artifact_rejects_development_next_cache(self):
        member = tarfile.TarInfo("packages/web/.next/cache/cache.js")
        member.size = 1
        self.make_archive(extra=member, artifact=True)
        result = self.run_update(build_mode="artifact")
        self.assertNotEqual(result.returncode, 0)
        self.assert_old_preserved()
        self.assertNotIn("npm ", self.events())
        self.assertNotIn("pm2 stop", self.events())

    def test_success_retains_only_recent_web_artifacts(self):
        old_backup_names = [
            "feelcurve-backup-20261210-100000-a1000001",
            "feelcurve-backup-20261211-100000-a1000002",
            "feelcurve-backup-20261212-100000-a1000003",
            "feelcurve-backup-20261213-100000-a1000004",
        ]
        old_failed_names = [
            "feelcurve-failed-20261210-100000-b1000001",
            "feelcurve-failed-20261211-100000-b1000002",
            "feelcurve-failed-20261212-100000-b1000003",
        ]
        old_upload_names = [
            "20261210-100000-c1000001",
            "20261211-100000-c1000002",
            "20261212-100000-c1000003",
            "20261213-100000-c1000004",
        ]
        for name in old_backup_names + old_failed_names:
            target = self.deploy_root / name
            (target / "marker").mkdir(parents=True)
            (target / "marker/state").write_text(name)
        old_release = self.deploy_root / "feelcurve-release-20261209-100000-d1000001"
        (old_release / "marker").mkdir(parents=True)
        (old_release / "marker/state").write_text("stale staging release")
        for name in old_upload_names:
            target = self.upload_root / name
            target.mkdir()
            (target / "source.tar.gz").write_text(name)

        result = self.run_update()
        self.assertEqual(result.returncode, 0, result.stdout)
        self.assertTrue((self.deploy_root / "feelcurve-backup-20261212-100000-a1000003").is_dir())
        self.assertTrue((self.deploy_root / "feelcurve-backup-20261213-100000-a1000004").is_dir())
        self.assertTrue((self.deploy_root / ("feelcurve-backup-" + self.release_id)).is_dir())
        self.assertFalse((self.deploy_root / "feelcurve-backup-20261210-100000-a1000001").exists())
        self.assertFalse((self.deploy_root / "feelcurve-backup-20261211-100000-a1000002").exists())
        self.assertFalse(old_release.exists())

        self.assertTrue((self.deploy_root / "feelcurve-failed-20261211-100000-b1000002").is_dir())
        self.assertTrue((self.deploy_root / "feelcurve-failed-20261212-100000-b1000003").is_dir())
        self.assertFalse((self.deploy_root / "feelcurve-failed-20261210-100000-b1000001").exists())

        self.assertTrue((self.upload_root / "20261212-100000-c1000003").is_dir())
        self.assertTrue((self.upload_root / "20261213-100000-c1000004").is_dir())
        self.assertTrue((self.upload_root / self.release_id).is_dir())
        self.assertFalse((self.upload_root / "20261210-100000-c1000001").exists())
        self.assertFalse((self.upload_root / "20261211-100000-c1000002").exists())

    def test_success_preserves_manual_directories_and_symlinks(self):
        manual_targets = [
            self.deploy_root / "feelcurve-backup-manual",
            self.deploy_root / "feelcurve-backup-20261210-100000-manual",
            self.deploy_root / "feelcurve-failed-20261210-100000-manual",
            self.deploy_root / "feelcurve-release-20261229-120000",
            self.deploy_root / "feelcurve-release-20261229-120000-manual",
            self.upload_root / "20261229-120000-manual",
            self.upload_root / "manualweb-20261229-120000",
        ]
        for target in manual_targets:
            target.mkdir()
            (target / "keep.txt").write_text("manual")

        symlink_target = self.case / "symlink-target"
        symlink_target.mkdir()
        (symlink_target / "keep.txt").write_text("symlink target")
        symlinks = [
            self.deploy_root / "feelcurve-backup-20261210-100000-a2000001",
            self.deploy_root / "feelcurve-failed-20261210-100000-a2000002",
            self.deploy_root / "feelcurve-release-20261210-100000-a2000003",
            self.upload_root / "20261210-100000-a2000004",
        ]
        for link in symlinks:
            link.symlink_to(symlink_target, target_is_directory=True)

        stale_release = self.deploy_root / "feelcurve-release-20261209-100000-a2000005"
        stale_release.mkdir()
        (stale_release / "state.txt").write_text("stale")

        result = self.run_update()
        self.assertEqual(result.returncode, 0, result.stdout)
        for target in manual_targets:
            self.assertTrue((target / "keep.txt").is_file(), target)
        for link in symlinks:
            self.assertTrue(link.is_symlink(), link)
            self.assertEqual(os.readlink(link), str(symlink_target))
        self.assertEqual((symlink_target / "keep.txt").read_text(), "symlink target")
        self.assertFalse(stale_release.exists())

    def test_success_keeps_current_backup_and_upload_regardless_of_name_order(self):
        previous_upload = self.upload_root / self.release_id
        self.release_id = "20261201-120000-deadbeef"
        previous_upload.rename(self.upload_root / self.release_id)
        self.archive = self.upload_root / self.release_id / "source.tar.gz"

        older_names = []
        for day, suffix in [("10", "0001"), ("11", "0002"), ("12", "0003"), ("13", "0004")]:
            backup_name = f"feelcurve-backup-202612{day}-100000-e100{suffix}"
            upload_name = f"202612{day}-100000-f100{suffix}"
            older_names.append((self.deploy_root / backup_name, self.upload_root / upload_name))
            (self.deploy_root / backup_name).mkdir()
            (self.upload_root / upload_name).mkdir()

        result = self.run_update()
        self.assertEqual(result.returncode, 0, result.stdout)
        self.assertTrue((self.deploy_root / ("feelcurve-backup-" + self.release_id)).is_dir())
        self.assertTrue((self.upload_root / self.release_id).is_dir())
        self.assertTrue(older_names[3][0].is_dir())
        self.assertTrue(older_names[3][1].is_dir())
        self.assertTrue(older_names[2][0].is_dir())
        self.assertTrue(older_names[2][1].is_dir())
        self.assertFalse(older_names[0][0].exists())
        self.assertFalse(older_names[0][1].exists())
        self.assertFalse(older_names[1][0].exists())
        self.assertFalse(older_names[1][1].exists())

    def test_failed_update_does_not_prune_artifacts(self):
        old_backup = self.deploy_root / "feelcurve-backup-20261210-100000-old"
        old_release = self.deploy_root / "feelcurve-release-20261210-100000-stale"
        old_upload = self.upload_root / "20261210-100000-old"
        old_backup.mkdir()
        old_release.mkdir()
        old_upload.mkdir()

        result = self.run_update("health-fail")
        self.assertNotEqual(result.returncode, 0)
        self.assertTrue(old_backup.is_dir())
        self.assertTrue(old_release.is_dir())
        self.assertTrue(old_upload.is_dir())

    def test_ci_failure_keeps_old_site(self):
        result = self.run_update("ci-fail")
        self.assertNotEqual(result.returncode, 0)
        self.assert_old_preserved()
        self.assertNotIn("pm2 stop", self.events())

    def test_build_failure_keeps_old_site(self):
        result = self.run_update("build-fail")
        self.assertNotEqual(result.returncode, 0)
        self.assert_old_preserved()
        self.assertNotIn("pm2 stop", self.events())

    def test_changed_pm2_configuration_rejected_before_switch(self):
        self.config_bytes = self.config_bytes.replace(b'"feelcurve-web"', b'"unexpected-app"', 1)
        self.make_archive()
        result = self.run_update()
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("PM2 configuration must keep", result.stdout)
        self.assert_old_preserved()
        self.assertNotIn("pm2 stop", self.events())

    def assert_rollback(self, mode):
        result = self.run_update(mode)
        self.assertNotEqual(result.returncode, 0)
        self.assert_old_preserved()
        failed = self.deploy_root / ("feelcurve-failed-" + self.release_id)
        self.assertEqual((failed / "packages/web/source.ts").read_text(), "new source")
        self.assertEqual(json.loads((self.case / "state.json").read_text())["saved_build"], "old-build")
        self.assertIn("Previous version restored", result.stdout)

    def test_restart_failure_rolls_back(self):
        self.assert_rollback("restart-fail")

    def test_health_failure_rolls_back(self):
        self.assert_rollback("health-fail")

    def test_save_failure_rolls_back(self):
        self.assert_rollback("save-fail")

    def test_checksum_failure_does_not_switch(self):
        result = self.run_update(wrong_sha=True)
        self.assertNotEqual(result.returncode, 0)
        self.assert_old_preserved()
        self.assertNotIn("npm ", self.events())

    def test_traversal_archive_rejected(self):
        member = tarfile.TarInfo("../escape")
        member.size = 1
        self.make_archive(member)
        result = self.run_update()
        self.assertNotEqual(result.returncode, 0)
        self.assert_old_preserved()
        self.assertNotIn("npm ", self.events())
        self.assertFalse((self.case / "escape").exists())

    def test_symlink_archive_rejected(self):
        member = tarfile.TarInfo("packages/web/link")
        member.type = tarfile.SYMTYPE
        member.linkname = "/etc/passwd"
        self.make_archive(member)
        result = self.run_update()
        self.assertNotEqual(result.returncode, 0)
        self.assert_old_preserved()
        self.assertNotIn("npm ", self.events())

    def test_hardlink_archive_rejected(self):
        member = tarfile.TarInfo("packages/web/link")
        member.type = tarfile.LNKTYPE
        member.linkname = "package.json"
        self.make_archive(member)
        result = self.run_update()
        self.assertNotEqual(result.returncode, 0)
        self.assert_old_preserved()

    def test_concurrent_update_rejected(self):
        import fcntl
        with (self.deploy_root / ".feelcurve-update.lock").open("w") as lock:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            result = self.run_update()
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("Another update is running", result.stdout)
        self.assert_old_preserved()
        self.assertNotIn("npm ", self.events())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--script", required=True, type=Path)
    parser.add_argument("--root", required=True, type=Path)
    args = parser.parse_args()
    if sys.platform != "linux":
        parser.error("Run these isolated checks on Linux")
    root = args.root.resolve()
    if root.exists() or root == Path("/") or root == Path("/opt/feelcurve"):
        parser.error("--root must be an unused explicit test-output directory")
    root.mkdir(parents=True)
    ServerUpdateTests.output_root = root
    ServerUpdateTests.script = args.script.resolve(strict=True)
    ServerUpdateTests.config_bytes = ServerUpdateTests.script.with_name("ecosystem.config.cjs").read_bytes()
    print("Retained isolated test output:", root, flush=True)
    suite = unittest.defaultTestLoader.loadTestsFromTestCase(ServerUpdateTests)
    result = unittest.TextTestRunner(verbosity=2).run(suite)
    return 0 if result.wasSuccessful() else 1


if __name__ == "__main__":
    sys.exit(main())
