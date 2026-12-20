function portrait(i){
const thai=i===0,box=i===1,gi=i===2
const skin=['#e6a170','#b96d48','#ffbf8c'][i],hair=['#67432e','#39272a','#502e22'][i],ink='#261811'
const path=(d,f='none')=>`<path d="${d}" fill="${f}"/>`
const eye=(x,y,s)=>`<g transform="translate(${x} ${y}) rotate(${s*7})">
<g class="blink"><ellipse rx="14" ry="12.7" fill="#fffdf6"/><circle cx="${i===0?-4:i===1?3:-1}" cy="2" r="5.2" fill="${ink}"/><circle stroke="none" cx="${i===0?-5:i===1?2:-2}" cy=".5" r="1.9" fill="white"/></g>
${path(s<0?'M-14 -15Q-8 -24 9 -16Q-3 -18 -14 -15Z':'M-10 -16Q3 -25 13 -14Q3 -19 -10 -16Z',hair)}
</g>`
const hand=s=>`<g transform="translate(${s<0?17:103} 99) scale(${s} 1)"><g class="mitt">
${gi?path('M-9 19L-12 2Q-17 -9 -11 -10Q-10 -16 -5 -13Q-1 -18 3 -13Q9 -14 10 -9Q15 -7 10 4L7 16Z',skin)+path('M-11 -10L-9 -4M-5 -13L-4 -6M3 -13L3 -7M-11 1Q-7 -6 2 -3M-10 8L9 6L11 22H-11Z','#fffbec'):
path('M-10 18L-12 2Q-21 -7 -12 -11Q-11 -23 4 -21Q20 -19 13 0L9 17Z',thai?'#4478aa':'#e84a3b')+path('M-11 -12Q-4 -10 -6 -3M-12 4L12 2L10 12L-10 14Z','#fff4d7')+path('M-4 -16Q2 -19 7 -16')}
</g></g>`
return `<svg class="toon t${i}" viewBox="0 0 120 120" aria-hidden="true"><g stroke="${ink}" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round">
${path('M15 128Q16 98 43 93L78 92Q104 97 106 128Z',gi?'#fffaf0':box?'#2e3952':'#aa3027')}
${gi?path('M41 94L65 124M79 94L55 124M34 97L54 123M86 97L66 123'):path('M40 94Q58 127 81 93Z',skin)}
<g class="bob"><g transform="rotate(${[-5,4,-3][i]} 60 65)">
${thai?path('M25 68Q19 79 8 89L12 79L5 83Q9 57 25 47M93 47Q116 63 110 88L103 78L103 92L79 71M70 25Q69 4 82 7Q98 1 97 19L88 30',hair):''}
${path('M18 68Q7 18 60 18Q108 15 102 70Z',hair)}
${path('M24 59C5 47 9 81 27 78M96 60C113 46 114 79 94 78',skin)}
${path('M20 58C20 26 45 26 65 27C97 27 104 50 98 74C94 93 80 103 57 101C30 100 17 82 20 58Z',skin)}
<path d="M22 69Q33 108 80 95Q58 108 34 91Q21 81 22 69" fill="#702212" opacity=".27" stroke="none"/>
${box?Array.from({length:8},(_,k)=>`<circle cx="${23+k*10.4}" cy="${38-15*Math.sin(k*.45)}" r="10" fill="${hair}"/>`).join('')+path('M15 52Q11 37 21 32Q56 42 98 30L105 46Q67 37 15 52Z','#da3c31'):
path(gi?'M17 57Q11 25 31 23L25 14L46 18Q61 5 72 14L67 7Q94 12 98 28L104 23L102 58L92 42L83 46L79 33L62 40L66 31L43 44L46 36L27 49L26 61Z':'M19 61Q6 38 29 23Q52 8 86 22Q109 27 101 65L93 50L86 54L87 44L74 35L78 44L59 36L61 43L39 36L41 43L31 41Z',hair)}
${thai?path('M16 46Q41 22 101 39L99 32Q44 15 16 38Z','#ef3e2a')+path('M78 27L86 29L84 36L76 34Z','#ffd260')+path('M77 17L82 12M85 19L91 13M27 26L37 20'):''}
${eye(40,64,-1)}${eye(78,63,1)}
${path('M57 71Q51 78 63 76')}
${gi?path('M47 83Q59 90 74 80Q65 101 47 83Z','#fffdf6'):box?path('M46 87Q61 77 75 86L69 90Q57 86 46 87Z','#fff9db'):path('M48 86Q54 79 69 84L74 90L63 88L59 90Z','#562b26')+path('M55 87L66 86')}
<path d="M29 80l2 -3m3 5l2 -3m45 0l2 -3m3 4l2 -3" stroke="#873d2b" stroke-width="1.2"/>
</g></g>${hand(-1)}${hand(1)}</g></svg>`
}
