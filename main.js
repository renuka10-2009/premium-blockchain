import { ethers } from "ethers";
import "./style.css";
import { CONTRACT_ADDRESS, CHAIN_ID, ABI } from "./config.js";

const app = document.querySelector("#app");
let provider, signer, account, contract;
const $ = (id) => document.getElementById(id);
const short = (s) => `${s.slice(0,6)}…${s.slice(-4)}`;
const fmtDate = (n) => new Date(Number(n)*1000).toLocaleString();
const escapeHTML = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const toast = (msg, type="info") => {
  const el=$("toast"); el.textContent=msg; el.className=`toast show ${type}`;
  setTimeout(()=>el.classList.remove("show"),4500);
};
const canonical = (d) => JSON.stringify({
  certificateId:d.certificateId.trim(),
  studentName:d.studentName.trim(),
  course:d.course.trim(),
  institution:d.institution.trim(),
  issueDate:d.issueDate,
  grade:d.grade.trim()
});
async function hashText(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return "0x" + Array.from(new Uint8Array(digest), b=>b.toString(16).padStart(2,"0")).join("");
}
function showPage(page) {
  document.querySelectorAll("[data-page]").forEach(el=>el.classList.toggle("active",el.dataset.page===page));
  document.querySelectorAll("[data-nav]").forEach(el=>el.classList.toggle("selected",el.dataset.nav===page));
  window.scrollTo({top:0,behavior:"smooth"});
}
app.innerHTML = `
<header class="header"><a class="logo" href="#"><span class="logo-mark">✳</span> certichain<span class="logo-dot">.</span></a>
<nav><button data-nav="overview" class="selected">Overview</button><button data-nav="issue">Issue certificate</button><button data-nav="verify">Verify</button></nav>
<div class="wallet-area"><span id="walletStatus" class="wallet-status"><i></i> Wallet not connected</span><button id="connectBtn" class="btn wallet-btn">Connect wallet ↗</button></div></header>
<main>
<section data-page="overview" class="page active">
  <div class="hero"><div class="hero-copy"><div class="kicker"><span class="pulse"></span> BLOCKCHAIN CREDENTIAL INFRASTRUCTURE</div>
  <h1>Proof that<br> <em>stays permanent.</em></h1>
  <p>Issue trusted academic credentials and verify their integrity against an Ethereum smart contract. Transparent, tamper-evident and independently verifiable.</p>
  <div class="hero-actions"><button class="btn btn-primary" data-go="verify">Verify a certificate <span>↗</span></button><button class="btn btn-ghost" data-go="issue">Issue credential</button></div>
  <div class="hero-foot"><span>◈ Ethereum secured</span><span>◈ SHA-256 fingerprints</span><span>◈ Public verification</span></div></div>
  <div class="visual"><div class="visual-grid"></div><div class="ring ring-a"></div><div class="ring ring-b"></div><div class="credential"><div class="credential-head"><b>✳ CERTICHAIN</b><span>VERIFIABLE CREDENTIAL</span></div><div class="credential-icon">✦</div><div class="credential-caption">CERTIFICATE OF COMPLETION</div><h3>Academic Achievement</h3><p>Secured with an on-chain fingerprint</p><div class="credential-rule"></div><div class="credential-meta"><span>ETHEREUM NETWORK</span><b>◉ VERIFIED RECORD</b></div></div><div class="float-chip chip-one"><span class="chip-dot"></span> On-chain integrity</div><div class="float-chip chip-two">SHA-256 <b>0x…</b></div></div></div>
  <div class="metric-strip"><div><strong>01</strong><span>Connect institution wallet</span></div><div><strong>02</strong><span>Issue immutable fingerprint</span></div><div><strong>03</strong><span>Verify from the blockchain</span></div><div><strong>04</strong><span>Revoke when required</span></div></div>
  <div class="content-block"><div class="section-intro"><div class="eyebrow">THE PLATFORM</div><h2>Credentials built on trust.</h2><p>Personal information remains off-chain. Only cryptographic fingerprints and issuer details are recorded in the smart contract.</p></div>
  <div class="feature-grid"><article><span>◈</span><h3>On-chain registry</h3><p>Certificate fingerprints are recorded on Ethereum through a Solidity smart contract.</p></article><article><span>⌁</span><h3>Tamper detection</h3><p>SHA-256 fingerprints reveal if certificate details have been changed.</p></article><article><span>✓</span><h3>Open verification</h3><p>Anyone can independently query the registry without an admin account.</p></article></div></div>
</section>
<section data-page="issue" class="page"><div class="page-heading"><div class="eyebrow">INSTITUTION CONSOLE</div><h1>Issue a credential<span>.</span></h1><p>Create a certificate fingerprint and permanently register it on Ethereum.</p></div>
<div class="panel issue-panel"><div class="panel-title"><div><span class="step">01</span><b>Certificate information</b></div><span class="secure-label">◈ PRIVATE DATA STAYS OFF-CHAIN</span></div>
<form id="issueForm"><div class="fields"><label>Student full name<input id="studentName" required placeholder="Enter student's name"></label><label>Certificate ID<input id="certificateId" required placeholder="e.g. UNI-2026-0001"></label><label>Course / qualification<input id="course" required placeholder="e.g. B.Sc. Computer Science"></label><label>Institution name<input id="institution" required placeholder="Institution / university"></label><label>Issue date<input id="issueDate" type="date" required></label><label>Grade / result<input id="grade" placeholder="Optional"></label></div>
<div class="form-footer"><p>By issuing, you confirm the information is accurate and authorized.</p><button class="btn btn-primary" id="issueBtn" type="submit">Register on Ethereum ↗</button></div></form><div id="issueOutput"></div></div></section>
<section data-page="verify" class="page"><div class="page-heading"><div class="eyebrow">PUBLIC REGISTRY</div><h1>Verify a certificate<span>.</span></h1><p>Check a certificate against its original on-chain fingerprint.</p></div>
<div class="panel verify-panel"><div class="verify-symbol">⌕</div><h2>Certificate lookup</h2><p>Enter the unique Certificate ID printed on the credential.</p><form id="verifyForm" class="lookup"><input id="lookupId" required placeholder="e.g. UNI-2026-0001"><button class="btn btn-primary" type="submit">Verify record ↗</button></form><div id="verifyOutput"></div></div>
<div class="panel integrity-panel"><div class="eyebrow">ADVANCED INTEGRITY CHECK</div><h2>Verify the certificate contents</h2><p>Enter the same details shown on the certificate. The system recomputes the SHA-256 fingerprint and compares it with the blockchain record.</p>
<form id="integrityForm"><div class="fields"><label>Student full name<input id="vName" required></label><label>Certificate ID<input id="vId" required></label><label>Course / qualification<input id="vCourse" required></label><label>Institution name<input id="vInstitution" required></label><label>Issue date<input id="vDate" type="date" required></label><label>Grade / result<input id="vGrade"></label></div><button class="btn btn-primary" type="submit">Check document integrity ↗</button></form><div id="integrityOutput"></div></div></section>
</main><footer><a class="logo" href="#"><span class="logo-mark">✳</span> certichain<span class="logo-dot">.</span></a><span>Academic blockchain credential registry</span><span>Built on Ethereum · Solidity</span></footer><div id="toast" class="toast"></div>`;

document.querySelectorAll("[data-nav]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.nav)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.go)));
$("issueDate").value = new Date().toISOString().slice(0,10);

async function connectWallet() {
  if (!window.ethereum) { toast("MetaMask not found. Install the MetaMask browser extension.", "error"); return; }
  try {
    await window.ethereum.request({method:"eth_requestAccounts"});
    provider = new ethers.BrowserProvider(window.ethereum);
    signer = await provider.getSigner(); account = await signer.getAddress();
    const network = await provider.getNetwork();
    if (Number(network.chainId) !== Number(CHAIN_ID)) {
      toast(`Switch MetaMask to chain ID ${CHAIN_ID} to use this deployment.`, "error");
      $("walletStatus").innerHTML = `<i class="warning"></i> Wrong network`; return;
    }
    if (!ethers.isAddress(CONTRACT_ADDRESS) || CONTRACT_ADDRESS === ethers.ZeroAddress) {
      toast("Contract address is not configured. Deploy the smart contract and update src/config.js.", "error"); return;
    }
    contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
    $("walletStatus").innerHTML = `<i class="connected"></i> ${short(account)}`;
    $("connectBtn").textContent = "Wallet connected ✓";
    toast("Wallet connected to the configured Ethereum network.", "success");
  } catch(e) { toast(e.shortMessage || e.message || "Wallet connection failed.", "error"); }
}
$("connectBtn").addEventListener("click", connectWallet);
if (window.ethereum) {
  window.ethereum.on("accountsChanged",()=>location.reload());
  window.ethereum.on("chainChanged",()=>location.reload());
}
function requireContract() {
  if (!contract) throw new Error("Connect MetaMask to the configured Ethereum network first.");
}
function output(id, html, type="success") { $(id).innerHTML=`<div class="result ${type}">${html}</div>`; }

$("issueForm").addEventListener("submit", async e=>{
  e.preventDefault();
  const btn=$("issueBtn"), out=$("issueOutput");
  try {
    requireContract();
    const data={studentName:$("studentName").value,certificateId:$("certificateId").value,course:$("course").value,institution:$("institution").value,issueDate:$("issueDate").value,grade:$("grade").value};
    const idHash=await hashText(data.certificateId.trim().toLowerCase());
    const dataHash=await hashText(canonical(data));
    btn.disabled=true; btn.textContent="Confirm transaction in MetaMask…";
    const existing=await contract.verifyCertificate(idHash);
    if(existing.exists) throw new Error("This Certificate ID is already registered on-chain.");
    const tx=await contract.issueCertificate(idHash,dataHash);
    output("issueOutput",`<b>Transaction submitted</b><p>Waiting for blockchain confirmation…</p><code>${escapeHTML(tx.hash)}</code>`,"pending");
    const receipt=await tx.wait();
    output("issueOutput",`<div class="result-head">✓ Certificate registered on Ethereum</div><p><b>Certificate ID:</b> ${escapeHTML(data.certificateId)}<br><b>Student:</b> ${escapeHTML(data.studentName)}<br><b>Issuer:</b> ${escapeHTML(account)}<br><b>Block number:</b> ${receipt.blockNumber}</p><p class="hash-label">ON-CHAIN DATA HASH</p><code>${dataHash}</code><p class="hash-label">TRANSACTION HASH</p><code>${tx.hash}</code><p class="fineprint">Save the certificate details and transaction hash. Personal details are not stored on-chain.</p>`);
    toast("Certificate successfully registered on-chain.", "success");
  } catch(err) { output("issueOutput",escapeHTML(err.shortMessage||err.reason||err.message||"Transaction failed."),"error"); }
  finally { btn.disabled=false; btn.textContent="Register on Ethereum ↗"; }
});

async function getRecord(id) {
  requireContract();
  const idHash=await hashText(id.trim().toLowerCase());
  const record=await contract.verifyCertificate(idHash);
  return {idHash,record};
}
$("verifyForm").addEventListener("submit",async e=>{
  e.preventDefault();
  try {
    const id=$("lookupId").value.trim(); const {record}=await getRecord(id);
    if(!record.exists) { output("verifyOutput","<b>✕ No certificate found</b><p>This ID is not registered in the connected blockchain registry.</p>","error"); return; }
    output("verifyOutput",`${record.revoked?"<b>⚠ Certificate has been revoked</b>":"<b>✓ Certificate record exists on Ethereum</b>"}<p><b>Certificate ID:</b> ${escapeHTML(id)}<br><b>Issuer:</b> ${escapeHTML(record.issuer)}<br><b>Issued:</b> ${escapeHTML(fmtDate(record.issuedAt))}<br><b>Status:</b> ${record.revoked?"Revoked":"Active"}</p><p class="hash-label">REGISTERED SHA-256 HASH</p><code>${record.dataHash}</code>`,record.revoked?"error":"success");
  } catch(err) { output("verifyOutput",escapeHTML(err.shortMessage||err.message||"Verification failed."),"error"); }
});
$("integrityForm").addEventListener("submit",async e=>{
  e.preventDefault();
  try {
    const data={studentName:$("vName").value,certificateId:$("vId").value,course:$("vCourse").value,institution:$("vInstitution").value,issueDate:$("vDate").value,grade:$("vGrade").value};
    const {record}=await getRecord(data.certificateId);
    if(!record.exists) { output("integrityOutput","<b>✕ Certificate not registered</b>","error"); return; }
    const computed=await hashText(canonical(data));
    const valid=computed.toLowerCase()===record.dataHash.toLowerCase();
    output("integrityOutput",valid&&!record.revoked?`<b>✓ CONTENTS MATCH THE ON-CHAIN RECORD</b><p>Certificate details are consistent with the registered fingerprint and the certificate is active.</p><code>${computed}</code>`:`<b>✕ INTEGRITY CHECK FAILED</b><p>${record.revoked?"This certificate has been revoked.":"The supplied details do not match the original on-chain fingerprint. The certificate may have been altered."}</p><code>Computed: ${computed}</code><code>On-chain: ${record.dataHash}</code>` ,valid&&!record.revoked?"success":"error");
  } catch(err) { output("integrityOutput",escapeHTML(err.shortMessage||err.message||"Integrity check failed."),"error"); }
});
