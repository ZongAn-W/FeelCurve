// Original 480 × 300 vector postcards. Each URL is self-contained so a copied demo also works offline.
function print(sky: string, horizon: string, art: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="300" viewBox="0 0 480 300">
 <defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".66" stop-color="${horizon}"/></linearGradient>
 <linearGradient id="water" x2="0" y2="1"><stop stop-color="#87d8c9"/><stop offset="1" stop-color="#16718b"/></linearGradient>
 <path id="pine" d="M0 0l-7 16h4l-8 14h5l-9 17h13v6h4v-6h13l-9-17h5l-8-14h4Z"/>
 <path id="birds" fill="none" stroke="#273552" stroke-width="2" d="M0 6q7-3 12 3 3-7 10-8M27 17q5-3 9 1 3-5 8-6M46 1q6-2 10 2 4-5 9-4"/>
 </defs><rect width="480" height="300" fill="url(#sky)"/>${art}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

const glints = Array.from(
  { length: 32 },
  (_, i) =>
    `<path d="M${(i * 83) % 466} ${195 + ((i * 47) % 101)}h${9 + ((i * 13) % 46)}" stroke="#ffefce" opacity=".48" stroke-linecap="round" stroke-width="2"/>`,
).join("");

function forest(count: number) {
  return Array.from(
    { length: count },
    (_, i) =>
      `<use href="#pine" transform="translate(${i * 9} ${115 + i * 5 + ((i * 41) % 20)}) scale(${(1.86 - i * 0.07).toFixed(2)})"/>`,
  ).join("");
}

export const alpine = print(
  "#2d80b4",
  "#f8dcaf",
  `
 <circle cx="321" cy="88" r="47" fill="#fff4cf"/>
 <path d="M0 87Q35 77 74 81T151 85L0 93ZM258 65l102-5 64 5Z" fill="#fff" opacity=".47"/>
 <use href="#birds" x="118" y="51"/>
 <path fill="#7195ab" d="M0 170L76 86 138 141 173 118 236 161 360 98 406 131 480 64V218H0Z"/>
 <path fill="#435c82" d="M35 196L148 124 175 126 236 46 325 144 369 121 480 187V215H0Z"/>
 <path fill="#fff8de" d="M148 124L175 126 236 46 303 120 265 101 246 107 222 87 194 131 181 132 157 154 173 132Z"/>
 <path fill="#c3d6dc" d="M236 46L222 87 194 131 211 87ZM246 107L265 101 287 131 253 114 236 137Z"/>
 <path fill="#2d4766" d="M236 47L254 86 290 118 277 115 309 154 248 102 238 74ZM189 137L218 106 193 147 158 167Z"/>
 <path fill="#236272" d="M0 128Q75 119 134 165T283 182L480 122V212H0Z"/>
 <path fill="url(#water)" d="M0 188H480V300H0Z"/>
 <path fill="#1c4057" d="M480 115L451 148 392 154 332 185 280 190 480 195ZM0 149L102 181 128 200 206 210 0 216Z"/>
 ${glints}
 <path fill="#fff5d9" d="M292 190v40h-26Zm4 7 16 32h-16Z"/><path fill="#173d53" d="M262 233h55l-7 7h-39Z"/>
 <path d="M268 244h38m-34 5h28m-24 6h18" stroke="#ffedca" opacity=".67" stroke-width="2"/>
 <g fill="#103146">${forest(16)}<path d="M0 181L57 203 80 242 144 255 166 278 216 300H0Z"/></g>
 <path fill="#132d42" d="M480 230L414 248 402 270 354 279 328 300H480Z"/>
`,
);

export const coast = print(
  "#f67e60",
  "#ffe7a1",
  `
 <circle fill="#fff7cf" cx="159" cy="91" r="53"/>
 <path fill="#fff7cf" opacity=".55" d="M0 52L84 48 131 54 0 58ZM269 82L392 72 480 81 480 86Z"/>
 <path fill="#db7861" d="M0 135Q48 124 98 152T220 178H0Z"/>
 <path fill="#428599" d="M0 172H480V300H0Z"/>
 <path fill="#f8ca88" d="M112 172H211L172 181 184 185 150 188 179 192 123 198 154 189 138 186 163 180Z"/>
 ${glints}<use href="#birds" x="219" y="74"/>
 <path fill="#30576b" d="M480 149L382 176 359 203 284 215 259 249 174 282 164 300H480Z"/>
 <g transform="translate(314 41)">
 <path fill="#fff4cf" d="M-12 41h24l12 131h-48Z"/>
 <path fill="#d94433" d="M-14 65h28l3 25h-34ZM-19 114h38l2 25h-42Z"/>
 <path fill="#611d3c" opacity=".27" d="M4 41h8l12 131H6Z"/>
 <path fill="#263b50" d="M-21 34h42v9h-42ZM-14 12h28v23h-28ZM-17 13L0 0l17 13ZM-4 51h6v9h-6Zm0 49h6v9h-6Z"/>
 <path fill="#ffdd72" d="M-10 17H8v13h-18Z"/></g>
 <path fill="#fff8d0" d="M348 169h62v36h-62Z"/><path fill="#aa3827" d="M337 171l22-22h38l22 22Z"/>
 <path fill="#142e42" d="M362 180h11v22h-11Zm22 0h13v11h-13Z"/>
 <path fill="#cb6635" d="M480 176L408 202 284 203 236 226 367 245 480 240Z"/>
 <path fill="#452942" d="M480 196L399 218 324 212 230 227 264 244 212 258 191 289 136 300H480Z"/>
 <path fill="#291e37" d="M480 220L376 254 343 282 298 300H480Z"/>
 <path d="M0 245q51 12 89-2t111-7M46 287q46-21 100-11" fill="none" stroke="#d1efdc" stroke-width="4"/>
`,
);

export const dunes = print(
  "#613c88",
  "#ffad83",
  `
 <circle cx="148" cy="87" r="52" fill="#ffdc99"/>
 <path fill="#b14c61" d="M0 161L90 129 193 171 229 165 272 123 283 91 331 86 345 126 391 156 450 106 480 107V225H0Z"/>
 <path fill="#ffb067" d="M0 146Q111 220 249 166T480 148V300H0Z"/>
 <path fill="#e0744c" d="M0 209Q130 169 249 166 211 171 155 200T0 258ZM251 225Q393 145 480 148V300H0Z"/>
 <path fill="#a33a53" d="M0 222Q91 182 237 222T480 190V300H0Z"/>
 <path fill="#552243" d="M480 214Q377 217 302 264T0 234V300H480Z"/>
 <path fill="#311831" d="M79 262V157q0-10 10-10t10 10v54q16-2 16-19v-11q0-8 7-8t7 8v19q0 28-30 29v38ZM79 205q-26-3-26-26v-7q0-7-7-7t-7 7v11q0 35 40 37Z"/>
 <use href="#birds" x="181" y="53"/>
`,
);
export const night = print(
  "#101c4c",
  "#a49be8",
  `
 ${Array.from({ length: 75 }, (_, i) => `<circle cx="${(i * 157) % 480}" cy="${(i * i * 43) % 147}" r="${i % 5 === 0 ? 1.7 : 0.9}" fill="#eefaff"/>`).join("")}
 <path d="M0 28Q107 164 220 72T480 60V125Q368 36 235 132T0 51" fill="#65f3cc" opacity=".29"/>
 <circle cx="332" cy="72" r="34" fill="#fffde8"/>
 <path fill="#423c87" d="M0 210L78 99 143 168 222 68 313 169 387 125 480 174V223H0Z"/>
 <path fill="#c2dfff" d="M222 68L180 121 211 104 227 117 228 94 257 107Z"/>
 <path d="M0 193H480V300H0Z" fill="#303b78"/>
 ${glints}
 <g fill="#101936">${forest(14)}<path d="M0 171L114 226 239 249 340 284 480 239V300H0Z"/></g>
`,
);
