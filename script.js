/* PAGE NAVIGATION */

function showPage(id){

document.querySelectorAll(".page").forEach(p=>{
p.classList.remove("active");
});

document.querySelectorAll(".navbtn").forEach(b=>{
b.classList.remove("active");
});

document.getElementById(id).classList.add("active");

const nav=document.querySelector(`[data-page="${id}"]`);
if(nav)nav.classList.add("active");

window.scrollTo({top:0,behavior:"smooth"});
}

document.querySelectorAll(".navbtn").forEach(btn=>{
btn.addEventListener("click",()=>{
showPage(btn.dataset.page);
});
});


/* QUIZZES */

const preData=[
["What is the main purpose of Booth's algorithm?",
["Unsigned addition","Signed binary multiplication","Binary division","Decimal subtraction"],1],

["Which representation is commonly used for signed numbers?",
["BCD","Gray code","Two's complement","Excess-3"],2],

["What operation is performed for the pair 01 in Radix-2?",
["A = A + M","A = A − M","No operation","A = A × M"],0],

["What operation is performed for the pair 10?",
["A = A + M","A = A − M","No operation","Left shift"],1],

["How many multiplier bits are processed in one Radix-2 iteration?",
["One","Two","Three","Four"],0]
];

const postData=[
["In Radix-2, what does the pair 11 indicate?",
["Addition","Subtraction","No operation","Division"],2],

["Which shift is used in Radix-2 Booth's algorithm?",
["Logical left shift","Arithmetic right shift","Logical right shift","Circular shift"],1],

["How many multiplier bits are processed per Radix-4 iteration?",
["One","Two","Three","Four"],1],

["Which operation corresponds to Radix-4 group 011?",
["+M","−M","+2M","−2M"],2],

["What is the result of −5 multiplied by 3?",
["15","−15","8","−8"],1]
];

function renderQuiz(type,data){

document.getElementById(type+"Questions").innerHTML=
data.map((q,i)=>`
<div class="quiz">
<p>Q${i+1}. ${q[0]}</p>

${q[1].map((v,j)=>`
<label>
<input type="radio" name="${type}${i}" value="${j}">
${String.fromCharCode(65+j)}. ${v}
</label>
`).join("")}

</div>
`).join("");

}

renderQuiz("pre",preData);
renderQuiz("post",postData);


function submitQuiz(type){

const data=type==="pre"?preData:postData;

let score=0;
let missing=0;

data.forEach((q,i)=>{

const selected=document.querySelector(
`input[name="${type}${i}"]:checked`
);

if(!selected)missing++;
else if(Number(selected.value)===q[2])score++;

});

if(missing){

document.getElementById(type+"Feedback").innerHTML=
`<div class="warning">Please answer all five questions. ${missing} question(s) are unanswered.</div>`;

return;
}

localStorage.setItem(
type==="pre"?"boothPreScore":"boothPostScore",
String(score)
);

let review="";

data.forEach((q,i)=>{

const selected=document.querySelector(
`input[name="${type}${i}"]:checked`
);

const correct=Number(selected.value)===q[2];

review+=`
<p class="${correct?"good":"bad"}">
Q${i+1}: ${correct?"Correct":"Incorrect"}.
Correct answer: ${String.fromCharCode(65+q[2])}.
${q[1][q[2]]}
</p>
`;

});

document.getElementById(type+"Feedback").innerHTML=
`<div class="score">Your Score: ${score}/5</div>${review}`;

updateProgress();

}


function resetQuiz(type){

const data=type==="pre"?preData:postData;

data.forEach((q,i)=>{

document.querySelectorAll(
`input[name="${type}${i}"]`
).forEach(x=>x.checked=false);

});

document.getElementById(type+"Feedback").innerHTML="";

localStorage.removeItem(
type==="pre"?"boothPreScore":"boothPostScore"
);

updateProgress();

}


function updateProgress(){

const p=localStorage.getItem("boothPreScore");
const t=localStorage.getItem("boothPostScore");

document.getElementById("dashPre").textContent=
p===null?"Not Attempted":p+"/5";

document.getElementById("dashPost").textContent=
t===null?"Not Attempted":t+"/5";

document.getElementById("dashImprove").textContent=
p!==null&&t!==null?
((Number(t)-Number(p)>0?"+":"")+
(Number(t)-Number(p))):"—";

document.getElementById("dashStatus").textContent=
p!==null&&t!==null?"Both Completed":
p!==null?"Post-Test Pending":"Pending";

}

updateProgress();


/* BINARY UTILITIES */

const mask=w=>(1n<<BigInt(w))-1n;

function signed(v,w){

v=BigInt(v)&mask(w);

const sign=1n<<BigInt(w-1);

return (v&sign)?v-(1n<<BigInt(w)):v;

}

function bits(v,w){

return (BigInt(v)&mask(w))
.toString(2)
.padStart(w,"0");

}


/* INPUT VALIDATION */

function getInputs(){

const M=Number(document.getElementById("M").value);
const Q=Number(document.getElementById("Q").value);
const n=Number(document.getElementById("bits").value);

if(!Number.isSafeInteger(M)||!Number.isSafeInteger(Q)){
throw Error("Please enter valid whole-number integers.");
}

const min=-(2**(n-1));
const max=2**(n-1)-1;

if(M<min||M>max||Q<min||Q>max){

throw Error(
`For ${n}-bit signed inputs, both M and Q must be between ${min} and ${max}.`
);

}

return {M,Q,n};

}


/* RADIX-2 BOOTH */

function radix2(M,Q,n){

const aw=n+1;

let A=0n;
let qr=BigInt(Q)&mask(n);
let qm=0n;

let adds=0;
let subs=0;

const rows=[];

for(let i=0;i<n;i++){

const pair=
`${Number(qr&1n)}${Number(qm)}`;

const beforeA=A;
const beforeQ=qr;
const beforeQM=qm;

let op="No operation";

if(pair==="01"){

A=signed(A+BigInt(M),aw);
op="A = A + M";
adds++;

}

else if(pair==="10"){

A=signed(A-BigInt(M),aw);
op="A = A − M";
subs++;

}

const afterOp=A;

/* Arithmetic right shift */

const combined=
(A<<BigInt(n+1))|
(qr<<1n)|
qm;

const shifted=signed(combined,2*n+2)>>1n;

A=signed(shifted>>BigInt(n+1),aw);
qr=(shifted>>1n)&mask(n);
qm=shifted&1n;

rows.push({
i:i+1,
pair,
beforeA,
beforeQ,
beforeQM,
op,
afterOp,
A,
Q:qr,
qm
});

}

const product=
((A&mask(n))<<BigInt(n))|qr;

const decimal=signed(product,2*n);

return {
rows,
product,
decimal,
adds,
subs,
iterations:n,
aWidth:aw
};

}


/* RADIX-4 BOOTH */

function radix4(M,Q,n){

const aw=n+2;

let A=0n;
let qr=BigInt(Q)&mask(n);
let qm=0n;

let adds=0;
let subs=0;

const rows=[];

for(let i=0;i<n/2;i++){

const q1=Number((qr>>1n)&1n);
const q0=Number(qr&1n);

const group=
`${q1}${q0}${Number(qm)}`;

const beforeA=A;
const beforeQ=qr;
const beforeQM=qm;

let op="No operation";
let digit=0;
let delta=0n;

if(group==="001"||group==="010"){

digit=1;
delta=BigInt(M);
op="A = A + M";
adds++;

}

else if(group==="011"){

digit=2;
delta=2n*BigInt(M);
op="A = A + 2M";
adds++;

}

else if(group==="100"){

digit=-2;
delta=-2n*BigInt(M);
op="A = A − 2M";
subs++;

}

else if(group==="101"||group==="110"){

digit=-1;
delta=-BigInt(M);
op="A = A − M";
subs++;

}

A=signed(A+delta,aw);

const afterOp=A;

/* Arithmetic right shift by two positions */

const combined=
(A<<BigInt(n+1))|
(qr<<1n)|
qm;

const shifted=signed(combined,2*n+3)>>2n;

A=signed(shifted>>BigInt(n+1),aw);
qr=(shifted>>1n)&mask(n);
qm=shifted&1n;

rows.push({
i:i+1,
group,
digit,
beforeA,
beforeQ,
beforeQM,
op,
afterOp,
A,
Q:qr,
qm
});

}

const product=
((A&mask(n))<<BigInt(n))|qr;

const decimal=signed(product,2*n);

return {
rows,
product,
decimal,
adds,
subs,
iterations:n/2,
aWidth:aw
};

}


/* SIMULATION OUTPUT */

function runSelected(){

try{

const {M,Q,n}=getInputs();

const method=document.getElementById("algorithm").value;

const r=method==="r2"?
radix2(M,Q,n):
radix4(M,Q,n);

const expected=M*Q;
const pass=Number(r.decimal)===expected;

const name=method==="r2"?
"Radix-2 Booth's Algorithm":
"Radix-4 Booth's Algorithm";

let html=`

<h3>Final Result</h3>

<div class="stats">

<div class="stat">
<small>CALCULATED PRODUCT</small>
<strong>${r.decimal}</strong>
</div>

<div class="stat">
<small>ITERATIONS</small>
<strong>${r.iterations}</strong>
</div>

<div class="stat">
<small>ADDITIONS</small>
<strong>${r.adds}</strong>
</div>

<div class="stat">
<small>SUBTRACTIONS</small>
<strong>${r.subs}</strong>
</div>

</div>

<p><b>Selected Algorithm:</b> ${name}</p>
<p><b>Bit Size:</b> ${n} bits</p>

<p><b>Final ${2*n}-bit Product:</b>
<span class="binary">${bits(r.product,2*n)}</span>
</p>

<p><b>Ordinary Multiplication:</b> ${M} × ${Q} = ${expected}</p>

<p><b>Algorithm Result:</b> ${r.decimal}</p>

<p class="${pass?"good":"bad"}">
Verification: ${pass?"PASS — Correct result":"FAIL — Result mismatch"}
</p>

<h3>Step-by-Step Execution</h3>

<div class="note">
<b>How to read the trace:</b><br>
1. Examine the multiplier bits or overlapping group.<br>
2. Identify the recoded value.<br>
3. Select the corresponding arithmetic operation.<br>
4. Observe A before and after the operation.<br>
5. Follow the arithmetic right shift and updated registers.
</div>
`;

r.rows.forEach(s=>{

const recoding=method==="r2"?
`Recoding Pair Q(0), Q(−1): <b class="binary">${s.pair}</b>`:
`Overlapping Group: <b class="binary">${s.group}</b> | Recoded Digit: <b>${s.digit}</b>`;

html+=`

<div class="step">

<h4>ITERATION ${s.i}</h4>

<p>Step 1 — ${recoding}</p>

<p>Step 2 — Selected Operation: <b>${s.op}</b></p>

<p>
Step 3 — Registers before operation:
</p>

<div class="registers">

<div class="reg">
<b>A BEFORE</b>
${bits(s.beforeA,r.aWidth)}
</div>

<div class="reg">
<b>Q BEFORE</b>
${bits(s.beforeQ,n)}
</div>

<div class="reg">
<b>Q(−1) BEFORE</b>
${s.beforeQM}
</div>

</div>

<p>
Step 4 — A after operation:
<span class="binary">${bits(s.afterOp,r.aWidth)}</span>
(Decimal: ${s.afterOp})
</p>

<p>
Step 5 — After arithmetic right shift by
${method==="r2"?"one":"two"} position(s):
</p>

<div class="registers">

<div class="reg">
<b>A AFTER SHIFT</b>
${bits(s.A,r.aWidth)}
</div>

<div class="reg">
<b>Q AFTER SHIFT</b>
${bits(s.Q,n)}
</div>

<div class="reg">
<b>Q(−1) AFTER SHIFT</b>
${s.qm}
</div>

</div>

</div>

`;

});

html+=`

<h3>Complete Register Trace</h3>

<div class="table-wrap">
<table>

<tr>
<th>Iteration</th>
<th>${method==="r2"?"Recoding Pair":"Overlapping Group"}</th>
<th>Operation</th>
<th>A Before</th>
<th>A After Operation</th>
<th>A After Shift</th>
<th>Q After Shift</th>
<th>Q(−1)</th>
</tr>
`;

r.rows.forEach(s=>{

html+=`

<tr>
<td>${s.i}</td>
<td>${method==="r2"?s.pair:s.group}</td>
<td>${s.op}</td>
<td class="binary">${bits(s.beforeA,r.aWidth)}</td>
<td class="binary">${bits(s.afterOp,r.aWidth)}</td>
<td class="binary">${bits(s.A,r.aWidth)}</td>
<td class="binary">${bits(s.Q,n)}</td>
<td>${s.qm}</td>
</tr>

`;

});

html+=`

</table>
</div>

<div class="note">
<b>Final Product Assembly:</b><br>
The final product is formed by concatenating the lower n bits
of the final accumulator A with the final n-bit Q register.
The resulting 2n-bit binary number is interpreted using
two's-complement representation.
</div>

`;

document.getElementById("simulationResult").innerHTML=html;

}
catch(e){

document.getElementById("simulationResult").innerHTML=
`<p class="bad">${e.message}</p>`;

}

}


function loadExample(){

document.getElementById("M").value=-5;
document.getElementById("Q").value=3;
document.getElementById("bits").value=4;
document.getElementById("algorithm").value="r4";

runSelected();

}


function clearSimulation(){

document.getElementById("M").value="";
document.getElementById("Q").value="";

document.getElementById("simulationResult").textContent=
"Enter valid signed integers and click Run Simulation.";

document.getElementById("comparisonResult").textContent=
"Enter valid inputs and click Compare Algorithms.";

}


/* COMPARISON COUNTS */

/* Radix-2: count Booth recoding additions and subtractions. */
function countR2(q,n){
    let adds=0, subs=0, previous=0;
    const value=BigInt(q)&mask(n);

    for(let i=0;i<n;i++){
        const current=Number((value>>BigInt(i))&1n);
        const pair=`${current}${previous}`;
        if(pair==="01") adds++;
        else if(pair==="10") subs++;
        previous=current;
    }

    return {adds,subs,total:adds+subs,iterations:n};
}

/* Radix-4: count operations from overlapping 3-bit recoding groups. */
function countR4(q,n){
    let adds=0, subs=0;
    const value=BigInt(q)&mask(n);

    for(let i=0;i<n/2;i++){
        const q1=Number((value>>BigInt(2*i+1))&1n);
        const q0=Number((value>>BigInt(2*i))&1n);
        const qm=i===0 ? 0 : Number((value>>BigInt(2*i-1))&1n);
        const group=`${q1}${q0}${qm}`;

        if(["001","010","011"].includes(group)) adds++;
        else if(["100","101","110"].includes(group)) subs++;
    }

    return {adds,subs,total:adds+subs,iterations:n/2};
}

/* Ordinary signed Shift-and-Add: sign is handled separately.
   k non-zero magnitude partial products require k-1 combining additions. */
function countShift(q,n){
    let value=Math.abs(q);
    let setBits=0;

    for(let i=0;i<n;i++){
        if(value%2===1) setBits++;
        value=Math.floor(value/2);
    }

    const adds=Math.max(0,setBits-1);
    return {
        adds,
        subs:0,
        total:adds,
        iterations:n,
        partialProducts:setBits
    };
}

/* Search every signed n-bit multiplier and retain all tie counts. */
function extremes(n,counter){
    const min=-(2**(n-1));
    const max=(2**(n-1))-1;
    let best=null, worst=null;
    let bestTies=0, worstTies=0;

    for(let q=min;q<=max;q++){
        const c=counter(q,n);
        const item={
            q,
            ops:c.total,
            adds:c.adds,
            subs:c.subs,
            iterations:c.iterations,
            partialProducts:c.partialProducts
        };

        if(best===null || c.total<best.ops){
            best=item;
            bestTies=1;
        } else if(c.total===best.ops){
            bestTies++;
        }

        if(worst===null || c.total>worst.ops){
            worst=item;
            worstTies=1;
        } else if(c.total===worst.ops){
            worstTies++;
        }
    }

    return {best,worst,bestTies,worstTies};
}

function caseTable(name,data){
    return `
    <h4>${name}</h4>
    <div class="table-wrap">
    <table>
      <tr>
        <th>Case</th><th>Multiplier (Q)</th><th>Iterations</th>
        <th>Additions</th><th>Subtractions</th><th>Total Operations</th>
      </tr>
      <tr>
        <td><b class="good">Best Case</b></td>
        <td>${data.best.q}</td><td>${data.best.iterations}</td>
        <td>${data.best.adds}</td><td>${data.best.subs}</td>
        <td><b>${data.best.ops}</b></td>
      </tr>
      <tr>
        <td><b class="bad">Worst Case</b></td>
        <td>${data.worst.q}</td><td>${data.worst.iterations}</td>
        <td>${data.worst.adds}</td><td>${data.worst.subs}</td>
        <td><b>${data.worst.ops}</b></td>
      </tr>
    </table>
    </div>
    <p class="muted">
      Number of multipliers tied for the minimum: ${data.bestTies};
      number tied for the maximum: ${data.worstTies}.
    </p>`;
}

/* COMPARISON DISPLAY */
function runComparison(){
    try{
        const {M,Q,n}=getInputs();
        const selected=[
            ["Radix-2 Booth",countR2(Q,n)],
            ["Radix-4 Booth",countR4(Q,n)],
            ["Ordinary Shift-and-Add",countShift(Q,n)]
        ];

        let html=`
          <h3>Selected Input: ${M} × ${Q}</h3>
          <p><b>Selected Bit Size:</b> ${n} bits</p>
          <h3>1. Selected Input Comparison</h3>
          <div class="table-wrap"><table>
          <tr><th>Method</th><th>Iterations</th><th>Additions</th>
          <th>Subtractions</th><th>Total Arithmetic Operations</th></tr>`;

        selected.forEach(([name,c])=>{
            html+=`<tr><td>${name}</td><td>${c.iterations}</td>
            <td>${c.adds}</td><td>${c.subs}</td><td><b>${c.total}</b></td></tr>`;
        });

        const r2=extremes(n,countR2);
        const r4=extremes(n,countR4);
        const shift=extremes(n,countShift);

        html+=`
          </table></div>
          <h3>2. Best-Case and Worst-Case Analysis</h3>
          <p>The following results are obtained by checking every possible
          signed multiplier for the selected bit size.</p>
          <div class="note"><b>Signed multiplier range:</b>
          ${-(2**(n-1))} to ${(2**(n-1))-1}.
          The multiplicand value does not change the recoding operation count;
          the multiplier bit pattern determines it.</div>
          ${caseTable("A. Radix-2 Booth's Algorithm",r2)}
          ${caseTable("B. Radix-4 Booth's Algorithm",r4)}
          ${caseTable("C. Ordinary Shift-and-Add",shift)}
          <h3>3. Overall Best/Worst Summary</h3>
          <div class="table-wrap"><table>
          <tr><th>Method</th><th>Best Multiplier</th><th>Minimum Operations</th>
          <th>Worst Multiplier</th><th>Maximum Operations</th></tr>
          <tr><td>Radix-2 Booth</td><td>${r2.best.q}</td>
          <td class="good">${r2.best.ops}</td><td>${r2.worst.q}</td>
          <td class="bad">${r2.worst.ops}</td></tr>
          <tr><td>Radix-4 Booth</td><td>${r4.best.q}</td>
          <td class="good">${r4.best.ops}</td><td>${r4.worst.q}</td>
          <td class="bad">${r4.worst.ops}</td></tr>
          <tr><td>Shift-and-Add</td><td>${shift.best.q}</td>
          <td class="good">${shift.best.ops}</td><td>${shift.worst.q}</td>
          <td class="bad">${shift.worst.ops}</td></tr>
          </table></div>
          <h3>4. Understanding the Results</h3>
          <p><b>Best Case:</b> A multiplier that gives the minimum number
          of counted arithmetic operations for that method.</p>
          <p><b>Worst Case:</b> A multiplier that gives the maximum number
          of counted arithmetic operations for that method.</p>
          <p>Radix-2 processes one multiplier bit per iteration, while
          Radix-4 processes two bits per iteration. Thus Radix-4 has fewer
          iterations for the supported even bit widths, but this does not
          automatically mean it performs fewer arithmetic operations.</p>
          <div class="note"><b>Counting convention:</b>
          <ul>
            <li>Each selected Booth accumulator addition is counted once.</li>
            <li>Each selected Booth accumulator subtraction is counted once.</li>
            <li>Radix-4 +2M and −2M each count as one operation.</li>
            <li>Shifts are not arithmetic additions/subtractions.</li>
            <li>Shift-and-Add combines k nonzero partial products using k−1 additions (zero if k is 0 or 1).</li>
            <li>Ordinary Shift-and-Add scans all n multiplier bit positions; its iteration count is n.</li>
          </ul></div>
          <p class="muted">Best and worst multiplier values can differ between
          methods because each method uses a different recoding or partial-product rule.</p>`;

        document.getElementById("comparisonResult").innerHTML=html;
    } catch(e){
        document.getElementById("comparisonResult").innerHTML=
          `<p class="bad">${e.message}</p>`;
    }
}