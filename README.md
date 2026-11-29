<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/header-dark.svg">
  <img src="assets/header-light.svg" width="100%" alt="Gonzalo Meana Balseiro, Cloud Architect and Full-Stack Engineer in Seoul. I design cloud architectures and build them end to end: from the infrastructure to the last pixel, with the AI in between.">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/specs-dark.svg">
  <img src="assets/specs-light.svg" width="100%" alt="Shipping since 2019 with teams in Korea, Spain, the UK, Mexico and the US. 4 generative-AI products architected end to end. 400k+ expert documents behind Tax Agent, sold as SaaS. #1 in the WMT 2024 patent translation task, presented at EMNLP 2024.">
</picture>

[Portfolio](https://gonzalomb.github.io/en/) · [Engineering notes](https://gonzalomb.github.io/en/blog/) · [CV](https://gonzalomb.github.io/en/cv/) · [LinkedIn](https://www.linkedin.com/in/gonzalo-meana-balseiro-90a523188/) · [Email](mailto:gonzalomeanabalseiro@gmail.com)

### Systems in production

Closed-source products I design and build at Samil PwC. The architecture drawing for each one is on the [portfolio](https://gonzalomb.github.io/en/#systems).

| System | Since | What it does | Built with |
| :-- | :-- | :-- | :-- |
| **Tax Agent** | 2024 | Answers tax questions in real time from 400,000+ expert documents, always with the evidence. Sold as SaaS to hundreds of companies. | Python · hybrid search · vector DB |
| **Business Report Translation** | 2024 | LLM translation for business reports that keeps domain terminology exact. The team's model ranked #1 in the WMT 2024 patent task. | SvelteKit · Python · Azure |
| **XBRL AI** | 2026 | Reviews XBRL filings against their DSD source, flags tagging errors and streams the fixes to the analyst in real time. | React · FastAPI · Python agents · SSE |
| **Document Builder** | 2026 | Turns one complex question into a multi-agent research run over the web and DART, and delivers it as slides, documents and infographics. | React · FastAPI · multi-agent |

### Stack

| Layer | Tools |
| :-- | :-- |
| Interface | React · TypeScript · SvelteKit · Next.js · Tailwind CSS |
| Services | Python (FastAPI) · Node.js · Go · gRPC · SSE |
| Agents | LLMs · RAG · multi-agent systems · vector DBs · hybrid search |
| Cloud | Azure · Kubernetes (AKS) · Docker · NATS · CI/CD |
| SAP | BTP · CAP · CDS · UI5 / Fiori · HANA Cloud · ABAP · OData |

<sub>SAP certified in ABAP Cloud back-end development, Fiori application development, Fiori system administration and SAP Build.</sub>

### Latest notes

<!-- notes:start -->
- `2026-11-28` [gonnawork | My Workspace, as Code](https://gonzalomb.github.io/en/blog/gonnawork-macos-workspace/)
- `2026-11-28` [claude-multi | The Plan Between Pro and Max](https://gonzalomb.github.io/en/blog/claude-multi-pro-max/)
- `2026-02-09` [k8s | aks debug](https://gonzalomb.github.io/en/blog/k8s-aks-debugging/)
<!-- notes:end -->

### Publications & press

- `2026-07-14` [Hundreds of companies bought the tax AI Samil built](https://www.mk.co.kr/en/stock/12098503) · Maeil Business
- `2024-10-21` [Efficient Terminology Integration for LLM-based Translation in Specialized Domains](https://arxiv.org/abs/2410.15690) · arXiv, WMT 2024
- `2024-10-07` [Samil PwC's translation AI ranks first at an international competition](https://www.wowtv.co.kr/NewsCenter/News/Read?articleId=202410078651i) · Hankyung TV (Korean)

<sub>Sheet GMB-000 · drawn by [`scripts/build.mjs`](scripts/build.mjs) · notes pulled daily from the blog's RSS feed</sub>
