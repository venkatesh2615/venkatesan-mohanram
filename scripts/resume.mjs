import {chromium} from 'playwright'
const b=await chromium.launch({executablePath:process.env.CHROME_PATH})
const p=await b.newPage()
await p.setContent(`<!doctype html><html lang="en"><meta charset="utf-8"><title>Venkatesan Mohanram | AI Engineering Lead</title>
<style>
@page{size:A4;margin:16mm 17mm}
body{font:10.6pt/1.43 Arial;color:#182438;margin:0}h1{font-size:26pt;line-height:1.1;letter-spacing:-1px;margin:0}
h2{font-size:10pt;letter-spacing:1.3px;text-transform:uppercase;color:#234f82;border-bottom:1px solid #bbcadc;padding-bottom:4px;margin:17px 0 8px}
h3{font-size:11pt;margin:10px 0 1px}p{margin:5px 0}a{color:#174e82}small{font-size:9.8pt}span{float:right;font:10pt Arial;color:#465870}ul{padding:0 0 0 18px;margin:5px 0}li{margin-bottom:4px}
</style>
<h1>Venkatesan Mohanram</h1><p style="font-size:13pt">AI Engineering Lead &nbsp; · &nbsp; Chennai, India</p>
<a href="https://venkatesan-mohanram.pages.dev/">Portfolio</a> &nbsp; · &nbsp;
<a href="https://www.linkedin.com/in/venkatesan-mohanram/">LinkedIn</a> &nbsp; · &nbsp;
<a href="https://github.com/venkatesh2615">GitHub</a>
<h2>Profile</h2>
<p>AI Engineering Lead with 7+ years in enterprise software and Python, including 3.5+ years in generative AI. I lead teams building multi-agent platforms, conversational chat and voice assistants, and document-grounded search across AWS and Azure.</p>
<h2>Experience</h2>
<h3><span>Aug 2021 – Present</span>Cognizant Technology Solutions</h3>
<small>Manager – Projects / AI Engineering Lead</small>
<ul><li>Designed and deployed 10+ production agents on AWS using Amazon Bedrock AgentCore and Strands. Built controls for tenant isolation, runtime identity, tool access and observability.</li>
<li>Engineered five real-time voice experiences with Nova Sonic and WebSockets, supporting interruptions, session recovery and synchronized interface actions.</li>
<li>Delivered document-grounded chat and search workflows on Azure using Azure OpenAI, AI Foundry, AI Search and Document Intelligence for proposal analysis and review.</li>
<li>Designed an MCP-based presentation workflow with template retrieval, slide editing, data masking, validation and retries. Combined vector search with structured data for deal discovery.</li>
<li>Mentored 25+ engineers and trainees, led design and code reviews, and coordinated technical training across teams.</li></ul>
<h3><span>Apr 2019 – Jul 2021</span>AIT Resource India Pvt. Ltd.</h3><small>Python Developer · Automation and Data Extraction</small>
<p>Developed and maintained 100+ extraction pipelines with Scrapy, Selenium and BeautifulSoup. Introduced asynchronous processing, schema validation and resilient retry handling.</p>
<h2>Engineering skills</h2>
<p><b>AI systems</b> &nbsp; LangChain, LangGraph, MCP, RAG, hybrid search, embeddings, reranking, guardrails</p>
<p><b>AWS</b> &nbsp; Bedrock, AgentCore, Nova Sonic, OpenSearch, Lambda, ECS, DynamoDB, CloudWatch</p>
<p><b>Azure</b> &nbsp; AI Foundry, Azure OpenAI, AI Search, Document Intelligence, Speech Service</p>
<p><b>Application engineering</b> &nbsp; Python, FastAPI, Django, React, SQL, Docker, Terraform, OpenTelemetry</p>
<h2>Recognition and education</h2>
<p>Claude Certified Architect – Foundations (2026) · AWS Certified AI Practitioner (2025)</p>
<p>Platinum Award / Runner-up, Cognizant Vibe Coding Week (2025) · Proposal automation</p>
<p>Bachelor of Computer Applications · Bishop Heber College, Tiruchirappalli (2011–2014)</p></html>`)
await p.pdf({path:'public/Venkatesan-Mohanram.pdf',preferCSSPageSize:true,tagged:true})
await b.close()
