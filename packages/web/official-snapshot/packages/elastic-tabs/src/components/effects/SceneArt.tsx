/** Decorative artwork for image, layout, and scrolling demos. */
export function SceneArt({ scene }: { scene: number }) {
  const index = scene % 6;
  return (
    <svg aria-hidden viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
      <rect width="200" height="150" fill={["#64cce4", "#e6a262", "#9e97da", "#e1c9a1", "#ff936c", "#184c54"][index]} />
      {index === 0 && (
        <>
          <circle cx="126" cy="42" r="23" fill="#fff8cd" />
          <path fill="#1587a3" d="M0 78h200v72H0Z" />
          <path fill="#035a7c" d="M0 100Q33 95 74 103T200 91v59H0Z" />
          <path fill="#ffe8b9" d="M0 115Q80 101 124 124T200 121v29H0Z"/>
          <path fill="#fff" d="M89 46v40H71Zm4 10v30h12Z"/>
          <path fill="#25415a" d="M67 88h42l-6 5H73Z"/>
          <path stroke="#fff9de" fill="none" strokeWidth="2" d="M116 83h21m-15 5h22m-38 9h21m-38 4h18M0 111Q80 97 124 120T200 117"/>
          <path fill="#123f44" d="M0 82 47 57 64 116 0 137ZM155 54 200 39V112L143 94Z"/>
        </>
      )}
      {index === 1 && (
        <>
          <circle cx="96" cy="54" r="37" fill="#fff1ac"/>
          <path fill="#dc6138" d="M0 128Q78 29 200 62v88H0Z"/>
          <path fill="#a63625" d="M0 60Q77 67 161 150H0Z"/>
          <path fill="#f9ae53" d="M0 66Q78 68 145 150H92Q68 88 0 66"/>
          <path fill="#562038" d="M0 150Q125 129 200 78v72Z"/>
        </>
      )}
      {index === 2 && (
        <>
          <circle cx="130" cy="47" r="31" fill="#fce0ca" />
          <path fill="#6467ab" d="M0 118 71 64 99 90 152 50 200 89v61H0Z"/>
          <path fill="#3d4177" d="M0 107 43 65 62 78 94 32 164 116 200 90v60H0Z"/>
          <path fill="#ffe4e2" d="M71 65 94 32 123 67 102 55 98 62 90 52Z"/>
          <path fill="#222945" d="M0 90 78 111 133 94 200 126v24H0Z"/>
        </>
      )}
      {index === 3 && (
        <>
          <path fill="#f8e2c1" d="M0 0h144v150H0Z"/>
          <path fill="#bc603d" d="M40 150V72a58 58 0 0 1 116 0v78Z"/>
          <path fill="#703422" d="M57 150V72a49 49 0 0 1 98 0v78Z"/>
          <path fill="#65adc1" d="M78 150V77a34 34 0 0 1 68 0v73Z"/>
          <circle cx="112" cy="74" r="13" fill="#ffebb4"/>
          <path fill="#1e747e" d="M78 103h68v47H78Z"/>
          <path stroke="#ffce92" strokeWidth="8" d="M74 117h77m-90 13h100M47 143h127"/>
        </>
      )}
      {index === 4 && (
        <>
          <circle cx="85" cy="56" r="29" fill="#ffe596"/>
          {[0, 37, 66, 90, 120, 148, 176].map((x,i) => (
            <g key={x} transform={`translate(${x} ${[52, 38, 90, 75, 42, 68, 20][i]})`}>
              <rect width="39" height="140" fill={i % 2 ? "#722a57" : "#aa3b51"}/>
              <path stroke="#ffb871" strokeDasharray="5 6" strokeWidth="5" d="M9 13v84m10-84v70"/>
            </g>
          ))}
          <path fill="#35264a" d="M0 110h50V82h27v35h41V62h38v53h44v35H0Z"/>
        </>
      )}
      {index === 5 && (
        <>
          <circle cx="102" cy="52" r="31" fill="#f5eba7"/>
          <path fill="#37846d" d="M0 70 73 41 157 93 200 63V150H0Z"/>
          <path fill="#6fb483" d="M0 86Q123 126 200 33V150H0Z"/>
          <path fill="#ffdb93" d="M90 99Q151 112 113 121T147 150H90Q53 133 98 120T90 99Z"/>
          {[23, 54, 142, 164].map((x, i) => (
            <path key={x} fill="#143d3b" transform={`translate(${x} ${i % 2 ? 38 : 11})`} d="M0 0 -20 60h10l-22 41h28v14h8v-14h28L10 60h10Z"/>
          ))}
        </>
      )}
    </svg>
  );
}
