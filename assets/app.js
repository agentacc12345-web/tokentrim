/* TokenTrim — client-side token/cost calculator, prompt compressor, USDC unlock.
   No dependencies, no network calls except the Base RPC lookup on Verify. */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ config */
  var ADS_ENABLED = false;                     // set true after pasting ad code into .ad-slot
  var USDC_ADDR = '0x7e00EB1D9723593FA9368494F745663a19755216';
  var USDC_CONTRACT = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';
  var PRICE_USDC = 5;                          // price of the pack
  var BASE_CHAIN_ID = 8453;
  var RPC_URLS = ['https://mainnet.base.org', 'https://base-rpc.publicnode.com', 'https://base.llamarpc.com'];
  var TRANSFER_TOPIC = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
  var LS_PRICES = 'tt.prices.v1';
  var LS_UNLOCK = 'tt.unlock.v1';
  var LS_SETTINGS = 'tt.settings.v1';

  /* ------------------------------------------------------------------ i18n */
  var I18N = {
    en: {
      'nav.calc': 'Calculator', 'nav.compress': 'Compressor', 'nav.pack': 'Cost pack', 'nav.cta': 'Pack — $5',
      'hero.badge': 'Free · runs entirely in your browser',
      'hero.title': 'Cut your LLM bill <em>before</em> the next deploy.',
      'hero.lede': 'Paste a prompt, see what it costs per call and per month across 15 models, then compress it — no API key, no upload, no tracking. Built for the 80% of spend that hides in system prompts, schemas and output length.',
      'hero.cta1': 'Estimate my cost', 'hero.cta2': 'Get the cost-cutting pack — $5 USDC',
      'hero.fact1': 'models · rates 2026-12-17', 'hero.fact2': 'requests sent with your text', 'hero.fact3': 'one-time pack, Base network',
      'xref.title': 'Why did my quota burn?',
      'xref.sub': 'Run a 100% local JSONL autopsy — logs never leave your machine.',
      'xref.go': 'Quota Autopsy →',
      'ad.slot': 'Ad slot',
      'calc.kicker': '01 · Token & cost',
      'calc.title': 'What does one call actually cost?',
      'calc.sub': 'Paste your real system prompt below, then set how often it runs. The estimate counts the whole input — system prompt, context and user turn — because that is what you are billed for.',
      'calc.promptLabel': 'Prompt / context you send on every call',
      'calc.chars': 'chars', 'calc.words': 'words', 'calc.tokens': 'tokens*',
      'calc.sample1': 'Load a bloated sample', 'calc.sample2': 'Load a JSON schema', 'calc.clear': 'Clear',
      'calc.hint': '* Client-side estimate (±10–15%). Bills use the provider tokenizer; treat this as a budgeting figure, not an invoice.',
      'calc.model': 'Model', 'calc.calls': 'Calls / day', 'calc.days': 'Days / month', 'calc.out': 'Output tokens / call', 'calc.cache': 'Cache hit %',
      'calc.batch': 'Batch API (−50%)', 'calc.batchHint': 'non-interactive jobs only',
      'calc.cacheHint': 'Cache hit % = share of input tokens that repeat a stable prefix and bill at the cached rate.',
      'calc.monthly': 'Monthly cost', 'calc.perCall': 'Cost per call', 'calc.tokensCall': 'Tokens per call', 'calc.cheapest': 'Cheapest model',
      'calc.editPrices': 'Edit prices',
      'tbl.model': 'Model', 'tbl.in': 'In $/M', 'tbl.out': 'Out $/M', 'tbl.call': 'Per call', 'tbl.month': 'Per month', 'tbl.relative': 'Relative',
      'tbl.note': 'Standard list prices. “Legacy” rows are retired or superseded models kept so old estimates stay comparable — they will not run new requests. Prices can be edited and are saved in this browser only.',
      'cmp.kicker': '02 · Prompt compressor',
      'cmp.title': 'Shrink the prompt without the LLM.',
      'cmp.sub': 'A rule-based pass over your text: politeness, hedges, filler phrases, duplicate lines and whitespace noise. Code blocks are left untouched. Nothing is sent anywhere — the whole compressor is JavaScript on this page.',
      'cmp.input': 'Your prompt', 'cmp.output': 'Compressed',
      'cmp.r1': 'Filler & politeness', 'cmp.r1h': '"please", "it is important that", "in order to" → "to"',
      'cmp.r2': 'Duplicate lines & sentences', 'cmp.r2h': 'keeps the first occurrence',
      'cmp.r3': 'Whitespace & punctuation noise', 'cmp.r3h': 'double spaces, stray blank lines, " ."',
      'cmp.r4': 'Unicode normalisation', 'cmp.r4h': 'curly quotes → ASCII, NFC',
      'cmp.r5': 'Drop articles', 'cmp.r5h': 'aggressive: "a/an/the", meaning usually survives',
      'cmp.copy': 'Copy', 'cmp.download': 'Download', 'cmp.tokens': 'tokens', 'cmp.saved': 'saved', 'cmp.usd': 'per month at current settings',
      'cmp.hint': 'Always diff the compressed prompt against real outputs before shipping — rules can remove a word that mattered. The monthly figure uses the prompt and settings from the calculator above.',
      'pack.kicker': '03 · Paid pack',
      'pack.title': 'The Developer AI Cost-Cutting Pack v1',
      'pack.sub': 'The calculator finds the waste. This is the write-up of how to remove it: contract-style prompt compression, JSON-schema slimming patterns, caching and batch layouts, a routing checklist, 12 copy-paste templates, and a measurement harness.',
      'pack.insideTitle': 'What is inside',
      'pack.i1': '<b>The six cost levers</b>, ranked by payoff, with the monthly-cost formula most estimates get wrong',
      'pack.i2': '<b>System prompt compression</b> — the Contract prompt template, a 214 → 58 token worked example, and the 7 deletion rules',
      'pack.i3': '<b>JSON schema slimming</b> — six patterns, measured 478 → 173 tokens on a real extraction schema',
      'pack.i4': '<b>Caching layout</b> — stable-prefix ordering, provider notes, break-even arithmetic',
      'pack.i5': '<b>Batch JSONL template</b> with the two-stage cheap-first pattern',
      'pack.i6': '<b>Model routing</b> — router prompt, routing table and the guardrails that stop it costing more',
      'pack.i7': '<b>12 copy-paste templates</b> — extraction, summarise-to-budget, RAG with citation budget, code review, JSON repair, SQL, tests, and more',
      'pack.i8': '<b>Measurement harness</b> — minimal instrumentation, eval prompt, cost per passing answer',
      'pack.i9': '<b>30-minute checklist</b> you can run on a live product this afternoon',
      'pack.freeTitle': 'Free preview — 3 of the templates',
      'pack.freeSub': 'These three are fully readable. The pack contains nine more plus the write-ups above.',
      'pack.p1': 'Contract system prompt (the compression template)',
      'pack.p2': 'Short-key JSON schema (biggest single saving)',
      'pack.p3': 'Insurance: strict extraction template',
      'pack.terms': 'Digital product: download is available immediately after on-chain verification. Because delivery is instant and copyable, refunds are not offered once the file is downloaded. Licence: one buyer, unlimited use in your own projects; no redistribution or resale of the pack itself.',
      'pay.note': 'One-time payment on Base. No subscription, no account, no email. The download unlocks in this browser once the transfer is verified on-chain.',
      'pay.cta': 'Pay 5 USDC on Base', 'pay.network': 'Network', 'pay.asset': 'Asset', 'pay.amount': 'Amount', 'pay.to': 'To', 'pay.token': 'USDC token',
      'pay.copy': 'copy', 'pay.qr': 'Scan with a Base-compatible wallet. The code is an EIP-681 USDC transfer for exactly 5 USDC to the address above.',
      'pay.wallet1': 'Open in Coinbase Wallet', 'pay.wallet2': 'Open in MetaMask',
      'pay.walletHint': 'If the deep link does not open, copy the address and send 5 USDC on Base from any wallet. Leave the network on Base — USDC sent on another chain cannot be recovered here.',
      'pay.txLabel': 'Transaction hash (after you send)', 'pay.verify': 'Verify',
      'pay.okTitle': 'Payment verified — pack unlocked',
      'pay.download': 'Download the pack (.md)',
      'pay.okHint': 'Save it somewhere durable — this browser keeps the unlock, but the link is tied to your purchase record here.',
      'faq.kicker': '04 · Notes', 'faq.title': 'How this works, honestly',
      'faq.q1': 'Is my prompt uploaded anywhere?',
      'faq.a1': 'No. Both the calculator and the compressor are static JavaScript. Nothing you type leaves the page; there is no backend and no analytics call with your text. The only requests that leave your browser are the Base RPC lookup when you press Verify, and the pack file, which loads only after a verified purchase.',
      'faq.q2': 'How accurate is the token estimate?',
      'faq.a2': 'It is a heuristic: Latin text around 4 characters per token, Hangul around 1.6, digits in groups of three, punctuation counted separately. Expect ±10–15% against the provider tokenizer. It is built for budgeting and for comparing prompts, which is where the savings are.',
      'faq.q3': 'Why prices dated 2026-12-17?',
      'faq.a3': 'Because list prices move. Every row was read from the provider pricing page on that date, legacy rows are marked, and the table is editable so you can keep using it after a price change. Gemini 3.8 Flash, for example, doubles on 2027-01-01.',
      'faq.q4': 'Do I need the pack to use the tools?',
      'faq.a4': 'No. The calculator and compressor are free and always will be. The pack is the written playbook — the templates, patterns and measurement harness — for people who want the fixes without deriving them again.',
      'foot.tag': 'LLM cost tooling', 'foot.prices': 'Prices: standard tier, verified 2026-12-17',
      'foot.legal': 'Prices, model names and token counts are provided for budgeting and are not a bill or a quote from any provider. The token estimate is approximate. Model availability changes without notice; legacy rows are labelled and cannot be used for new requests. This page collects no personal data and stores only your own calculator settings in this browser.',

      'dyn.perMonth': 'per month', 'dyn.calls': 'calls', 'dyn.vsSelected': 'vs {m} selected', 'dyn.days': 'days',
      'dyn.usage': '{c} calls/day · {d} days · {m}',
      'dyn.tokSub': 'input {i} + output {o}', 'dyn.copyOk': 'Copied', 'dyn.copiedHash': 'Hash copied',
      'dyn.needPrompt': 'Paste a prompt above to see numbers.',
      'dyn.verify.empty': 'Enter the transaction hash from your wallet after sending.',
      'dyn.verify.bad': 'That does not look like a transaction hash (0x + 64 hex characters).',
      'dyn.verify.wait': 'Checking Base…',
      'dyn.verify.pending': 'No receipt yet — the transaction may still be confirming. Wait a few seconds and press Verify again.',
      'dyn.verify.failed': 'That transaction reverted on-chain, so no USDC moved. Nothing was charged; you can send again.',
      'dyn.verify.notfound': 'No matching USDC transfer to the pack address in this transaction. Check that you sent USDC (not ETH) on Base, to the exact address, and that the amount is at least {p} USDC.',
      'dyn.verify.rpc': 'Could not reach the Base RPC from this browser. Your payment is not affected — retry, or keep the hash and verify later.',
      'dyn.verify.ok': 'Verified: {a} USDC on Base · block {b} · {d}',
      'dyn.unlockDetail': 'Transfer {h}… to {addr} confirmed at block {b}. Your copy is unlocked in this browser. Keep the pack for yourself — the licence is single-buyer.',
      'dyn.alreadyUnlocked': 'Already unlocked on this browser.',
      'dyn.downloadStarted': 'Download started.',
      'dyn.resetPrices': 'Reset prices'
    },
    ko: {
      'nav.calc': '계산기', 'nav.compress': '압축기', 'nav.pack': '비용 팩', 'nav.cta': '팩 — $5',
      'hero.badge': '무료 · 전부 브라우저에서 실행',
      'hero.title': '다음 배포 전에 <em>LLM 청구서</em>부터 깎으세요.',
      'hero.lede': '프롬프트를 붙여넣으면 15개 모델 기준 호출당·월 비용이 바로 나오고, 그 자리에서 압축까지 됩니다. API 키도, 업로드도, 추적도 없습니다. 시스템 프롬프트·스키마·출력 길이에 숨어 있는 지출 80%를 겨냥했습니다.',
      'hero.cta1': '내 비용 계산하기', 'hero.cta2': '비용 절감 팩 받기 — $5 USDC',
      'hero.fact1': '모델 · 단가 2026-12-17', 'hero.fact2': '내 텍스트가 나간 요청 수', 'hero.fact3': '1회 결제, Base 네트워크',
      'xref.title': '내 쿼터는 왜 탔을까?',
      'xref.sub': '브라우저 안에서만 도는 100% 로컬 JSONL 부검 — 로그는 기기 밖으로 나가지 않습니다.',
      'xref.go': 'Quota Autopsy 열기 →',
      'ad.slot': '광고 자리',
      'calc.kicker': '01 · 토큰과 비용',
      'calc.title': '호출 한 번에 얼마가 나갈까?',
      'calc.sub': '실제로 쓰는 시스템 프롬프트를 붙여넣고 하루 호출 수를 정하세요. 입력 전체(시스템 프롬프트 + 컨텍스트 + 사용자 턴)를 계산합니다. 청구서가 그렇게 나오니까요.',
      'calc.promptLabel': '매 호출마다 보내는 프롬프트 / 컨텍스트',
      'calc.chars': '자', 'calc.words': '단어', 'calc.tokens': '토큰*',
      'calc.sample1': '비대한 샘플 불러오기', 'calc.sample2': 'JSON 스키마 불러오기', 'calc.clear': '지우기',
      'calc.hint': '* 클라이언트 추정치(±10~15%). 실제 청구는 제공자 토크나이저 기준입니다. 청구서가 아니라 예산용 숫자로 쓰세요.',
      'calc.model': '모델', 'calc.calls': '하루 호출 수', 'calc.days': '월 일수', 'calc.out': '호출당 출력 토큰', 'calc.cache': '캐시 적중 %',
      'calc.batch': '배치 API(−50%)', 'calc.batchHint': '실시간 아닌 작업만',
      'calc.cacheHint': '캐시 적중 % = 입력 중 고정 프리픽스가 반복돼 캐시 단가로 청구되는 비율.',
      'calc.monthly': '월 비용', 'calc.perCall': '호출당 비용', 'calc.tokensCall': '호출당 토큰', 'calc.cheapest': '가장 싼 모델',
      'calc.editPrices': '단가 수정',
      'tbl.model': '모델', 'tbl.in': '입력 $/M', 'tbl.out': '출력 $/M', 'tbl.call': '호출당', 'tbl.month': '월', 'tbl.relative': '상대',
      'tbl.note': '표준 정가입니다. ‘레거시’ 행은 은퇴·대체된 모델로, 과거 견적을 비교하려고 남겨 둔 것이며 신규 요청은 불가합니다. 단가는 수정할 수 있고 이 브라우저에만 저장됩니다.',
      'cmp.kicker': '02 · 프롬프트 압축기',
      'cmp.title': 'LLM 없이 프롬프트 줄이기.',
      'cmp.sub': '규칙 기반으로 텍스트를 훑습니다: 공손 표현, 군더더기, 중복 줄, 공백 노이즈. 코드 블록은 건드리지 않습니다. 어디로도 전송되지 않고, 압축기는 이 페이지의 자바스크립트입니다.',
      'cmp.input': '원본 프롬프트', 'cmp.output': '압축 결과',
      'cmp.r1': '군더더기·공손 표현', 'cmp.r1h': '"please", "it is important that", "in order to" → "to"',
      'cmp.r2': '중복 줄·문장', 'cmp.r2h': '첫 번째만 남깁니다',
      'cmp.r3': '공백·구두점 노이즈', 'cmp.r3h': '이중 공백, 빈 줄, " ."',
      'cmp.r4': '유니코드 정규화', 'cmp.r4h': '둥근 따옴표 → ASCII, NFC',
      'cmp.r5': '관사 제거', 'cmp.r5h': '공격적: "a/an/the", 뜻은 대개 유지',
      'cmp.copy': '복사', 'cmp.download': '내려받기', 'cmp.tokens': '토큰', 'cmp.saved': '절감', 'cmp.usd': '현재 설정 기준 월',
      'cmp.hint': '배포 전에 압축본으로 실제 출력을 꼭 비교하세요. 규칙이 필요한 단어를 지울 수 있습니다. 월 절감액은 위 계산기의 프롬프트와 설정을 씁니다.',
      'pack.kicker': '03 · 유료 팩',
      'pack.title': '개발자용 AI 비용 절감 팩 v1',
      'pack.sub': '계산기가 낭비를 찾습니다. 이 문서는 그것을 없애는 방법입니다: 계약형 프롬프트 압축, JSON 스키마 경량화 패턴, 캐싱·배치 배치도, 모델 라우팅 체크리스트, 복붙 템플릿 12종, 측정 하네스.',
      'pack.insideTitle': '구성',
      'pack.i1': '<b>비용 레버 6개</b> — 효과 순 정렬, 대부분이 틀리는 월 비용 공식 포함',
      'pack.i2': '<b>시스템 프롬프트 압축</b> — 계약형 템플릿, 214 → 58 토큰 실례, 삭제 규칙 7개',
      'pack.i3': '<b>JSON 스키마 경량화</b> — 패턴 6종, 실제 추출 스키마에서 478 → 173 토큰 측정',
      'pack.i4': '<b>캐싱 배치도</b> — 고정 프리픽스 순서, 제공자별 요점, 손익분기 계산',
      'pack.i5': '<b>배치 JSONL 템플릿</b> — 싼 모델 먼저, 필요한 것만 승격하는 2단 패턴',
      'pack.i6': '<b>모델 라우팅</b> — 라우터 프롬프트, 라우팅 표, 오히려 비싸지는 걸 막는 가드레일',
      'pack.i7': '<b>복붙 템플릿 12종</b> — 추출, 예산 요약, 인용 예산 RAG, 코드 리뷰, JSON 복구, SQL, 테스트 등',
      'pack.i8': '<b>측정 하네스</b> — 최소 계측, 평가 프롬프트, 통과 답변당 비용',
      'pack.i9': '<b>30분 체크리스트</b> — 오늘 오후 운영 중인 서비스에 적용',
      'pack.freeTitle': '무료 미리보기 — 템플릿 3종',
      'pack.freeSub': '이 3개는 전문 공개입니다. 팩에는 9개가 더 있고 위 문서들이 함께 들어갑니다.',
      'pack.p1': '계약형 시스템 프롬프트(압축 템플릿)',
      'pack.p2': '짧은 키 JSON 스키마(가장 큰 단일 절감)',
      'pack.p3': '보험: 엄격 추출 템플릿',
      'pack.terms': '디지털 상품: 온체인 검증 직후 바로 내려받을 수 있습니다. 전달이 즉시·복제 가능하므로 파일을 내려받은 뒤에는 환불하지 않습니다. 라이선스: 구매자 1인, 본인 프로젝트에서 무제한 사용, 팩 자체의 재배포·재판매 금지.',
      'pay.note': 'Base에서 1회 결제. 구독·계정·이메일 없음. 전송이 온체인에서 검증되면 이 브라우저에서 다운로드가 열립니다.',
      'pay.cta': 'Base에서 5 USDC 결제', 'pay.network': '네트워크', 'pay.asset': '자산', 'pay.amount': '금액', 'pay.to': '받는 곳', 'pay.token': 'USDC 컨트랙트',
      'pay.copy': '복사', 'pay.qr': 'Base 지갑으로 스캔하세요. 위 주소로 정확히 5 USDC를 보내는 EIP-681 전송 코드입니다.',
      'pay.wallet1': 'Coinbase Wallet로 열기', 'pay.wallet2': 'MetaMask로 열기',
      'pay.walletHint': '딥링크가 열리지 않으면 주소를 복사해 아무 지갑에서나 Base의 USDC 5개를 보내세요. 네트워크는 반드시 Base — 다른 체인으로 보낸 USDC는 여기서 복구할 수 없습니다.',
      'pay.txLabel': '트랜잭션 해시(전송 후)', 'pay.verify': '검증',
      'pay.okTitle': '결제 확인됨 — 팩 잠금 해제',
      'pay.download': '팩 내려받기(.md)',
      'pay.okHint': '오래 보관할 곳에 저장하세요. 이 브라우저는 잠금 해제를 기억하지만, 링크는 여기 구매 기록에 묶여 있습니다.',
      'faq.kicker': '04 · 참고', 'faq.title': '솔직한 동작 방식',
      'faq.q1': '내 프롬프트가 어디로 올라가나요?',
      'faq.a1': '아니요. 계산기와 압축기 모두 정적 자바스크립트입니다. 입력한 내용은 페이지를 떠나지 않고, 백엔드도 분석 호출도 없습니다. 브라우저 밖으로 나가는 요청은 ‘검증’을 눌렀을 때의 Base RPC 조회와, 결제 검증 뒤에만 불러오는 팩 파일 두 가지입니다.',
      'faq.q2': '토큰 추정은 얼마나 정확한가요?',
      'faq.a2': '휴리스틱입니다. 라틴 문자 약 4자/토큰, 한글 약 1.6자/토큰, 숫자는 3자리 묶음, 구두점 별도. 제공자 토크나이저 대비 ±10~15%로 보세요. 예산을 잡고 프롬프트끼리 비교하는 용도이고, 절감은 바로 거기서 나옵니다.',
      'faq.q3': '단가 기준일이 2026-12-17인 이유는?',
      'faq.a3': '정가가 움직이기 때문입니다. 모든 행은 그날 제공자 가격 페이지에서 읽었고, 레거시 행은 표시했으며, 표는 수정할 수 있어 가격이 바뀐 뒤에도 쓸 수 있습니다. 예를 들어 Gemini 3.8 Flash는 2027-01-01에 두 배가 됩니다.',
      'faq.q4': '도구를 쓰려면 팩이 필요한가요?',
      'faq.a4': '아니요. 계산기와 압축기는 무료이고 계속 무료입니다. 팩은 다시 유도하지 않고 고치고 싶은 사람을 위한 글로 된 플레이북입니다.',
      'foot.tag': 'LLM 비용 도구', 'foot.prices': '단가: 표준 등급, 2026-12-17 확인',
      'foot.legal': '단가·모델명·토큰 수는 예산용으로 제공되며 어떤 제공자의 청구서나 견적도 아닙니다. 토큰 추정은 근사치입니다. 모델 제공 여부는 예고 없이 바뀌고, 레거시 행은 표시되어 있으며 신규 요청에 쓸 수 없습니다. 이 페이지는 개인정보를 수집하지 않고 계산기 설정만 이 브라우저에 저장합니다.',

      'dyn.perMonth': '월', 'dyn.calls': '회', 'dyn.vsSelected': '{m} 대비', 'dyn.days': '일',
      'dyn.usage': '{c}회/일 · {d}일 · {m}',
      'dyn.tokSub': '입력 {i} + 출력 {o}', 'dyn.copyOk': '복사됨', 'dyn.copiedHash': '해시 복사됨',
      'dyn.needPrompt': '위에 프롬프트를 붙여넣으면 숫자가 나옵니다.',
      'dyn.verify.empty': '전송 후 지갑의 트랜잭션 해시를 넣어 주세요.',
      'dyn.verify.bad': '트랜잭션 해시 형식이 아닙니다(0x + 64자리 16진수).',
      'dyn.verify.wait': 'Base에서 확인 중…',
      'dyn.verify.pending': '아직 영수증이 없습니다. 확정 중일 수 있으니 몇 초 뒤 다시 검증하세요.',
      'dyn.verify.failed': '이 트랜잭션은 온체인에서 실패(revert)해 USDC가 이동하지 않았습니다. 결제된 것이 없으니 다시 보내면 됩니다.',
      'dyn.verify.notfound': '이 트랜잭션에 팩 주소로 간 USDC 전송이 없습니다. Base에서 USDC(ETH 아님)를 정확한 주소로, {p} USDC 이상 보냈는지 확인하세요.',
      'dyn.verify.rpc': '이 브라우저에서 Base RPC에 닿지 못했습니다. 결제에는 영향이 없습니다. 다시 시도하거나 해시를 보관했다가 나중에 검증하세요.',
      'dyn.verify.ok': '검증됨: Base에서 {a} USDC · 블록 {b} · {d}',
      'dyn.unlockDetail': '{addr}로의 전송 {h}… 이 블록 {b}에서 확정되었습니다. 이 브라우저에서 사본이 열렸습니다. 라이선스는 1인 구매자용입니다.',
      'dyn.alreadyUnlocked': '이 브라우저에서는 이미 잠금이 풀려 있습니다.',
      'dyn.downloadStarted': '내려받기를 시작했습니다.',
      'dyn.resetPrices': '단가 초기화'
    }
  };

  var lang = 'en';
  function t(key, vars) {
    var s = (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]); });
    return s;
  }

  function applyLang(next) {
    lang = next === 'ko' ? 'ko' : 'en';
    document.documentElement.lang = lang;
    document.getElementById('lang-en').setAttribute('aria-pressed', String(lang === 'en'));
    document.getElementById('lang-ko').setAttribute('aria-pressed', String(lang === 'ko'));
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (el) {
      var k = el.getAttribute('data-i18n');
      if (I18N[lang][k] || I18N.en[k]) el.textContent = t(k);
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-html]'), function (el) {
      el.innerHTML = t(el.getAttribute('data-i18n-html'));
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-ph]'), function (el) {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph')));
    });
    render();
    renderPayDetail();
  }

  /* ------------------------------------------------------------- tokenizer */
  function countTokens(text) {
    if (!text) return 0;
    var n = 0, re, m;
    re = /([A-Za-z]+(?:['’][A-Za-z]+)?)|(\d+)|([\uAC00-\uD7A3\u1100-\u11FF\u3131-\u318E]+)|([\u3040-\u30FF\u4E00-\u9FFF]+)|(\n)|([^\sA-Za-z0-9\uAC00-\uD7A3\u3040-\u30FF\u4E00-\u9FFF])/g;
    while ((m = re.exec(text)) !== null) {
      if (m[1]) { var L = m[1].length; n += L <= 6 ? 1 : Math.ceil(L / 4.5); }
      else if (m[2]) { n += Math.max(1, Math.ceil(m[2].length / 3)); }
      else if (m[3]) { n += m[3].length * 0.62 + 0.4; }
      else if (m[4]) { n += m[4].length; }
      else if (m[5]) { n += 0.35; }
      else if (m[6]) { n += /[.,;:!?'"()\[\]{}]/.test(m[6]) ? 0.35 : 1; }
    }
    return Math.max(1, Math.round(n));
  }

  function countWords(text) {
    var m = text.trim().match(/[^\s]+/g);
    return m ? m.length : 0;
  }

  /* ------------------------------------------------------------ compressor */
  var FILLER = [
    [/\bplease\s+note\s+that\b/gi, 'note:'],
    [/\bplease\b\s*/gi, ''],
    [/\bkindly\b\s*/gi, ''],
    [/\bthank you (?:so much |very much )?for (?:your |the )?(?:help|time|assistance|patience)[^.!?\n]*[.!?]?\s*/gi, ''],
    [/\bthank you(?:\s+very\s+much)?[.!]?\s*/gi, ''],
    [/\bthanks[.!]?\s*/gi, ''],
    [/\bI would (?:really )?like you to\b\s*/gi, ''],
    [/\bit is (?:very |really |extremely )?important (?:to note )?that(?: you)?\b\s*/gi, ''],
    [/\bit is (?:crucial|essential|vital) (?:to note )?that\b\s*/gi, ''],
    [/\bmake sure (?:to|that you)\b\s*/gi, ''],
    [/\bbe sure to\b\s*/gi, ''],
    [/\bafter you (?:are done|finish),? you should\b\s*/gi, 'then '],
    [/\bin order to\b/gi, 'to'],
    [/\bdue to the fact that\b/gi, 'because'],
    [/\bat this point in time\b/gi, 'now'],
    [/\bin the event that\b/gi, 'if'],
    [/\bprior to\b/gi, 'before'],
    [/\bsubsequent to\b/gi, 'after'],
    [/\ba (?:large )?number of\b/gi, 'many'],
    [/\b(?:a )?majority of\b/gi, 'most'],
    [/\bwith regard to\b/gi, 'about'],
    [/\bin terms of\b/gi, 'for'],
    [/\bas an AI (?:language )?model,?\s*/gi, ''],
    [/\byou are an AI (?:language )?model\.?\s*/gi, ''],
    [/\balways (?:remember|keep in mind) that\b\s*/gi, ''],
    [/\bkeep in mind that\b\s*/gi, ''],
    [/\bnote that\b\s*/gi, ''],
    [/\bI want you to\b\s*/gi, ''],
    [/\bI need you to\b\s*/gi, ''],
    [/\byou should also\b\s*/gi, 'also '],
    [/\b(?:very|really|extremely|quite|basically|actually|essentially|simply|definitely|certainly|literally)\b,?\s+/gi, ''],
    [/\bof course,?\s*/gi, ''],
    [/\bin fact,?\s*/gi, ''],
    [/\s{2,}/g, ' '],
    /* Korean */
    [/부탁\s*드립니다\.?/g, ''],
    [/부탁드려요\.?/g, ''],
    [/감사합니다\.?/g, ''],
    [/고맙습니다\.?/g, ''],
    [/꼭\s+/g, ''],
    [/정말\s+/g, ''],
    [/매우\s+/g, ''],
    [/아주\s+/g, ''],
    [/될\s*수\s*있으면\s*/g, ''],
    [/가능하면\s*/g, ''],
    [/참고로\s*/g, ''],
    [/다음과\s*같이\s*/g, '']
  ];

  function splitFences(text) {
    return text.split(/(```[\s\S]*?```)/g);
  }

  function normalizeUnicode(s) {
    try { s = s.normalize('NFC'); } catch (e) { /* older engines */ }
    return s
      .replace(/[\u2018\u2019\u201A\u2032]/g, "'")
      .replace(/[\u201C\u201D\u201E\u2033]/g, '"')
      .replace(/[\u2013\u2014]/g, '-')
      .replace(/\u00A0/g, ' ')
      .replace(/\u2026/g, '...');
  }

  function compress(text, opts) {
    var parts = splitFences(text);
    var out = parts.map(function (part) {
      if (part.slice(0, 3) === '```') {
        return opts.space ? part.replace(/^[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n') : part;
      }
      var s = part;
      if (opts.unicode) s = normalizeUnicode(s);
      if (opts.filler) {
        FILLER.forEach(function (rule) { s = s.replace(rule[0], rule[1]); });
      }
      if (opts.dedupe) {
        var seen = {};
        s = s.split('\n').filter(function (line) {
          var key = line.trim().toLowerCase().replace(/\s+/g, ' ');
          if (key.length < 8) return true;
          if (seen[key]) return false;
          seen[key] = 1;
          return true;
        }).join('\n');
        s = s.replace(/([^\n]{20,}?[.!?])\s+(?=\1)/g, '$1 ');
      }
      if (opts.articles) {
        s = s.replace(/\b(?:a|an|the)\s+(?=[a-z])/g, '');
      }
      if (opts.space) {
        s = s.replace(/[ \t]{2,}/g, ' ')
             .replace(/[ \t]+([,.;:!?])/g, '$1')
             .replace(/,\s*,/g, ',')
             .replace(/\n{3,}/g, '\n\n')
             .replace(/[ \t]+$/gm, '');
      }
      /* tidy leftovers from filler removal, then repair sentence case */
      s = s.replace(/^[ \t]*[-•]\s*\n/gm, '')
           .replace(/[ \t]{2,}/g, ' ')
           .replace(/\n{3,}/g, '\n\n')
           .replace(/(^|[.!?:]\s+|\n)([a-z])/g, function (mm, p1, p2) { return p1 + p2.toUpperCase(); });
      return s;
    });
    return out.join('').trim();
  }

  /* ---------------------------------------------------------------- samples */
  var SAMPLE_SYSTEM = [
    'You are a very helpful and experienced technical writer who specialises in writing clear documentation for software developers. It is really important that you always write in a professional tone and avoid being too casual.',
    '',
    'Please make sure that the documentation you write is accurate and clear and easy to understand for developers of all levels. You should not make things up or hallucinate any information. Always double check that what you write is based on the information provided to you.',
    '',
    'Please respond with a summary followed by a description and then a list of examples. Make sure the summary comes first and is short, and the description should be longer. Do not add any sections that were not requested. It is very important that you only output what was asked for and nothing else. Thank you.',
    '',
    'In order to keep the output useful, in the event that the input is missing information, you should ask for it rather than guessing. Due to the fact that developers read these docs quickly, prior to writing any section, consider what they need first.',
    '',
    'Note that you are writing for an audience that includes beginners. Keep in mind that examples help. Basically, always prefer a concrete example over an abstract description.',
    '',
    'Thank you for your help!'
  ].join('\n');

  var SAMPLE_SCHEMA = JSON.stringify({
    type: 'object',
    description: 'Extract the structured invoice data from the document.',
    properties: {
      invoice_number: { type: 'string', description: 'The invoice number as printed, including any prefix.' },
      customer_full_name: { type: 'string', description: 'Full legal name of the customer the invoice is billed to.' },
      customer_email_address: { type: 'string', description: 'Email address listed on the invoice for the customer, if present.' },
      invoice_issue_date: { type: 'string', description: 'The date printed on the invoice. ISO 8601 format (YYYY-MM-DD).' },
      invoice_total_amount: { type: 'number', description: 'Total amount due including tax, as a number without currency symbols.' },
      currency_code: { type: 'string', description: 'ISO 4217 three letter currency code for the invoice total.' },
      payment_status: {
        type: 'string',
        description: 'One of: open, pending, paid, cancelled or refunded. Use open when the invoice has been issued but not yet paid, pending when payment is processing.'
      },
      line_items: {
        type: 'array',
        description: 'Every line item on the invoice, in the order they appear.',
        items: {
          type: 'object',
          properties: {
            item_description: { type: 'string' },
            quantity_ordered: { type: 'number' },
            unit_price_amount: { type: 'number' },
            line_total_amount: { type: 'number' }
          },
          required: ['item_description', 'line_total_amount']
        }
      }
    },
    required: ['invoice_number', 'invoice_total_amount', 'currency_code']
  }, null, 2);

  /* ------------------------------------------------------------------ state */
  var state = { prices: {}, editPrices: false, settings: { model: 'gpt-6.2-sol', calls: 2000, days: 30, out: 500, cache: 0, batch: false } };

  function loadStore() {
    try {
      var p = JSON.parse(localStorage.getItem(LS_PRICES) || '{}');
      if (p && typeof p === 'object') state.prices = p;
      var s = JSON.parse(localStorage.getItem(LS_SETTINGS) || 'null');
      if (s && typeof s === 'object') state.settings = Object.assign(state.settings, s);
    } catch (e) { /* ignore */ }
  }
  function saveStore() {
    try {
      localStorage.setItem(LS_PRICES, JSON.stringify(state.prices));
      localStorage.setItem(LS_SETTINGS, JSON.stringify(state.settings));
    } catch (e) { /* ignore */ }
  }

  function modelPrice(m) {
    var o = state.prices[m.id] || {};
    return {
      in: typeof o.in === 'number' ? o.in : m.in,
      out: typeof o.out === 'number' ? o.out : m.out,
      cached: typeof o.cached === 'number' ? o.cached : (typeof m.cached === 'number' ? m.cached : m.in)
    };
  }
  function getModel(id) {
    for (var i = 0; i < window.TT_MODELS.length; i++) if (window.TT_MODELS[i].id === id) return window.TT_MODELS[i];
    return window.TT_MODELS[0];
  }

  /* ------------------------------------------------------------ formatting */
  function money(n) {
    if (!isFinite(n)) return '—';
    if (n === 0) return '$0';
    if (n < 0.01) return '$' + n.toFixed(6).replace(/0+$/, '').replace(/\.$/, '');
    if (n < 100) return '$' + n.toFixed(2);
    if (n < 10000) return '$' + n.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return '$' + Math.round(n).toLocaleString('en-US');
  }
  function num(n) { return (Math.round(n * 100) / 100).toLocaleString(lang === 'ko' ? 'ko-KR' : 'en-US'); }

  /* --------------------------------------------------------------- renderer */
  var els = {};
  function cacheEls() {
    ['prompt-input', 'm-chars', 'm-words', 'm-tokens', 'model-select', 'calls-day', 'days-month', 'out-tokens', 'cache-hit',
     'batch-opt', 'k-monthly', 'k-monthly-sub', 'k-percall', 'k-percall-sub', 'k-tokcall', 'k-tokcall-sub',
     'k-cheapest', 'k-cheapest-sub', 'cmp-body', 'price-stamp', 'toggle-edit', 'cmpr-in', 'cmpr-out', 'c-before', 'c-after',
     'c-saved', 'c-usd', 'r-filler', 'r-dedupe', 'r-space', 'r-unicode', 'r-articles', 'copy-out', 'dl-out', 'clear-prompt',
     'tx-hash', 'verify-btn', 'verify-status', 'unlocked', 'unlock-detail', 'download-pack', 'pay-qr', 'wallet-coinbase',
     'wallet-metamask', 'scroll-pay', 'pay-addr', 'pay-amount']
      .forEach(function (id) { els[id] = document.getElementById(id); });
  }

  function inputTokens() { return countTokens(els['prompt-input'].value); }

  function currentInputs() {
    var s = state.settings;
    return {
      model: getModel(s.model),
      calls: Math.max(0, Number(s.calls) || 0),
      days: Math.min(31, Math.max(1, Number(s.days) || 30)),
      out: Math.max(0, Number(s.out) || 0),
      cache: Math.min(100, Math.max(0, Number(s.cache) || 0)),
      batch: !!s.batch,
      inTok: inputTokens()
    };
  }

  function costPerCall(m, inp, out, cachePct, batch) {
    var p = modelPrice(m);
    var hit = Math.min(100, Math.max(0, cachePct)) / 100;
    var c = (inp * (1 - hit) * p.in + inp * hit * p.cached + out * p.out) / 1e6;
    if (batch) c *= 0.5;
    return c;
  }

  function render() {
    if (!els['prompt-input']) return;
    var val = els['prompt-input'].value;
    els['m-chars'].textContent = num(val.length);
    els['m-words'].textContent = num(countWords(val));
    els['m-tokens'].textContent = num(countTokens(val));

    var I = currentInputs();
    var perCall = costPerCall(I.model, I.inTok, I.out, I.cache, I.batch);
    var monthly = perCall * I.calls * I.days;

    els['k-monthly'].textContent = money(monthly);
    els['k-monthly-sub'].textContent = I.inTok ? t('dyn.usage', { c: num(I.calls), d: I.days, m: I.model.name }) : t('dyn.needPrompt');
    els['k-percall'].textContent = money(perCall);
    els['k-percall-sub'].textContent = I.model.name + ' · ' + modelPrice(I.model).in.toFixed(2) + '/' + modelPrice(I.model).out.toFixed(2) + ' $/M';
    els['k-tokcall'].textContent = num(I.inTok + I.out);
    els['k-tokcall-sub'].textContent = t('dyn.tokSub', { i: num(I.inTok), o: num(I.out) });

    /* table */
    var rows = window.TT_MODELS.map(function (m) {
      var c = costPerCall(m, I.inTok, I.out, I.cache, I.batch);
      return { m: m, per: c, month: c * I.calls * I.days, p: modelPrice(m) };
    });
    var current = rows.filter(function (r) { return r.m.status !== 'legacy'; });
    current.sort(function (a, b) { return a.month - b.month; });
    var legacyRows = rows.filter(function (r) { return r.m.status === 'legacy'; });
    var ordered = current.concat(legacyRows);
    var maxMonth = ordered.reduce(function (mx, r) { return Math.max(mx, r.month); }, 0) || 1;
    var cheapest = current[0];

    els['k-cheapest'].textContent = cheapest ? cheapest.m.name : '—';
    els['k-cheapest-sub'].textContent = cheapest ? money(cheapest.month) + ' / ' + t('dyn.perMonth') : '';

    var html = ordered.map(function (r) {
      var sel = r.m.id === state.settings.model ? ' sel' : '';
      var leg = r.m.status === 'legacy' ? ' legacy' : '';
      var tag = r.m.status === 'legacy'
        ? '<span class="tag legacy">legacy</span>'
        : (r === cheapest ? '<span class="tag low">lowest</span>' : '');
      var pct = Math.max(2, Math.round((r.month / maxMonth) * 100));
      var inCell = state.editPrices
        ? '<input type="number" min="0" step="0.01" value="' + r.p.in + '" data-price="' + r.m.id + '" data-kind="in">'
        : '$' + r.p.in.toFixed(2);
      var outCell = state.editPrices
        ? '<input type="number" min="0" step="0.01" value="' + r.p.out + '" data-price="' + r.m.id + '" data-kind="out">'
        : '$' + r.p.out.toFixed(2);
      return '<tr class="' + (sel + leg).trim() + '" data-model="' + r.m.id + '">' +
        '<td><span class="model-name"><span class="vendor">' + r.m.vendor + '</span>' + r.m.name + tag + '</span>' +
        (r.m.note ? '<span class="hint" style="display:block;margin:1px 0 0">' + r.m.note + '</span>' : '') + '</td>' +
        '<td class="' + (state.editPrices ? 'price-edit' : '') + '">' + inCell + '</td>' +
        '<td class="' + (state.editPrices ? 'price-edit' : '') + '">' + outCell + '</td>' +
        '<td>' + money(r.per) + '</td>' +
        '<td><b>' + money(r.month) + '</b></td>' +
        '<td class="hide-sm"><span class="bar"><i style="width:' + pct + '%"></i></span></td></tr>';
    }).join('');
    els['cmp-body'].innerHTML = I.inTok ? html : '<tr><td colspan="6" style="text-align:center;color:var(--ink-faint);padding:26px">' + t('dyn.needPrompt') + '</td></tr>';

    els['price-stamp'].textContent = (lang === 'ko' ? '단가 기준일 ' : 'Prices verified ') + window.TT_PRICE_DATE;
    els['toggle-edit'].textContent = state.editPrices ? t('dyn.resetPrices') : t('calc.editPrices');

    /* compressor */
    var src = els['cmpr-in'].value;
    var out = src ? compress(src, {
      filler: els['r-filler'].checked, dedupe: els['r-dedupe'].checked, space: els['r-space'].checked,
      unicode: els['r-unicode'].checked, articles: els['r-articles'].checked
    }) : '';
    if (els['cmpr-out'].value !== out) els['cmpr-out'].value = out;
    var tb = countTokens(src), ta = countTokens(out);
    els['c-before'].textContent = num(tb);
    els['c-after'].textContent = num(ta);
    var saved = tb ? Math.max(0, Math.round((1 - ta / tb) * 100)) : 0;
    els['c-saved'].textContent = saved + '%';
    var savedPerCall = Math.max(0, tb - ta);
    var monthlySaved = savedPerCall * I.calls * I.days * modelPrice(I.model).in / 1e6;
    els['c-usd'].textContent = money(monthlySaved);
  }

  /* -------------------------------------------------------------- payments */
  function baseUrl() {
    var u = location.href.split('#')[0].split('?')[0];
    return u;
  }
  function buildWalletLinks() {
    var url = baseUrl();
    var host = location.host + location.pathname;
    els['wallet-coinbase'].href = 'https://go.cb-w.com/dapp?cb_url=' + encodeURIComponent(url);
    els['wallet-metamask'].href = 'https://metamask.app.link/dapp/' + host.replace(/^\/+/, '');
  }

  function setStatus(kind, html) {
    var el = els['verify-status'];
    el.className = 'status show ' + kind;
    el.innerHTML = html;
  }
  function clearStatus() { els['verify-status'].className = 'status'; }

  function rpcOne(url, method, params) {
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 12000) : null;
    return fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: method, params: params || [] }),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      if (!r.ok) throw new Error('http-' + r.status);
      return r.json();
    }).then(function (j) {
      if (j.error) throw new Error(j.error.message || 'rpc-error');
      return j.result;
    }).then(function (res) {
      if (timer) clearTimeout(timer);
      return res;
    }, function (err) {
      if (timer) clearTimeout(timer);
      throw err;
    });
  }

  function rpc(method, params) {
    var i = 0;
    function attempt() {
      if (i >= RPC_URLS.length) return Promise.reject(new Error('all-rpc-failed'));
      var url = RPC_URLS[i++];
      return rpcOne(url, method, params).catch(attempt);
    }
    return attempt();
  }

  function pad32(hexNo0x) { return hexNo0x.toLowerCase().replace(/^0x/, '').padStart(64, '0'); }

  function verifyTransfer(txHash) {
    var want = BigInt(Math.round(PRICE_USDC * 1e6));
    return rpc('eth_getTransactionReceipt', [txHash]).then(function (rc) {
      if (!rc) return { state: 'pending' };
      if (rc.status !== '0x1') return { state: 'reverted' };
      var to = pad32(USDC_ADDR), contract = USDC_CONTRACT.toLowerCase();
      var total = BigInt(0), hits = 0;
      (rc.logs || []).forEach(function (log) {
        if ((log.address || '').toLowerCase() !== contract) return;
        if ((log.topics || [])[0] !== TRANSFER_TOPIC) return;
        if (!log.topics[2] || log.topics[2].toLowerCase() !== '0x' + to) return;
        try { total += BigInt(log.data); hits++; } catch (e) { /* skip malformed */ }
      });
      var amount = Number(total) / 1e6;
      var ok = total >= want;
      return rpc('eth_getBlockByNumber', [rc.blockNumber, false]).then(function (blk) {
        var ts = blk && blk.timestamp ? parseInt(blk.timestamp, 16) : null;
        return {
          state: ok ? 'ok' : 'short', amount: amount, hits: hits,
          block: parseInt(rc.blockNumber, 16), ts: ts, from: rc.from
        };
      });
    });
  }

  function fmtDate(ts) {
    if (!ts) return '';
    try {
      return new Date(ts * 1000).toLocaleString(lang === 'ko' ? 'ko-KR' : 'en-GB', { year: 'numeric', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' });
    } catch (e) { return ''; }
  }

  function unlockWith(rec) {
    try { localStorage.setItem(LS_UNLOCK, JSON.stringify(rec)); } catch (e) { /* ignore */ }
    showUnlocked(rec);
  }

  function showUnlocked(rec) {
    els['unlocked'].className = 'unlocked show';
    ensurePack().catch(function () {});
    els['unlock-detail'].textContent = t('dyn.unlockDetail', {
      addr: USDC_ADDR.slice(0, 6) + '…' + USDC_ADDR.slice(-4),
      h: rec.hash.slice(0, 10), b: rec.block
    });
  }

  function runVerify() {
    var raw = (els['tx-hash'].value || '').trim();
    if (!raw) { setStatus('err', t('dyn.verify.empty')); return; }
    if (!/^0x[0-9a-fA-F]{64}$/.test(raw)) { setStatus('err', t('dyn.verify.bad')); return; }
    els['verify-btn'].disabled = true;
    setStatus('wait', t('dyn.verify.wait'));
    verifyTransfer(raw).then(function (r) {
      els['verify-btn'].disabled = false;
      if (r.state === 'pending') { setStatus('wait', t('dyn.verify.pending')); return; }
      if (r.state === 'reverted') { setStatus('err', t('dyn.verify.failed')); return; }
      if (r.state === 'short') {
        setStatus('err', t('dyn.verify.notfound', { p: PRICE_USDC }) + (r.hits ? ' (' + r.amount + ' USDC found)' : ''));
        return;
      }
      setStatus('ok', '<b>' + t('dyn.verify.ok', { a: r.amount, b: r.block, d: fmtDate(r.ts) }) + '</b>');
      unlockWith({ hash: raw, amount: r.amount, block: r.block, ts: r.ts, from: r.from });
    }).catch(function (err) {
      els['verify-btn'].disabled = false;
      setStatus('err', t('dyn.verify.rpc') + (err && err.message ? ' <span class="mono" style="font-size:11px">(' + String(err.message).slice(0, 80) + ')</span>' : ''));
    });
  }

  function ensurePack() {
    if (window.TT_PACK_B64) return Promise.resolve();
    return new Promise(function (resolve, reject) {
      var sc = document.createElement('script');
      sc.src = 'assets/pack.js';
      sc.onload = resolve;
      sc.onerror = function () { reject(new Error('pack-load-failed')); };
      document.head.appendChild(sc);
    });
  }

  function downloadPack() {
    ensurePack().then(function () {
      var b64 = window.TT_PACK_B64 || '';
      if (!b64) return;
      var bin = atob(b64);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      var blob = new Blob([bytes], { type: 'text/markdown;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'TokenTrim-pack-v1.md';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    }).catch(function () {
      var el = els['unlock-detail'];
      if (el) el.textContent = 'Pack file failed to load — check your connection and press download again.';
    });
  }

  function renderPayDetail() {
    if (els['pay-amount']) els['pay-amount'].textContent = PRICE_USDC.toFixed(2);
  }

  /* ------------------------------------------------------------------ copy */
  function copyText(text, btn) {
    function done() {
      if (!btn) return;
      var old = btn.textContent;
      btn.textContent = t('dyn.copyOk');
      setTimeout(function () { btn.textContent = old; }, 1200);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else { fallback(); }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { /* ignore */ }
      document.body.removeChild(ta);
    }
  }

  /* ------------------------------------------------------------------ wire */
  function bind() {
    document.getElementById('lang-en').addEventListener('click', function () { applyLang('en'); });
    document.getElementById('lang-ko').addEventListener('click', function () { applyLang('ko'); });

    els['prompt-input'].addEventListener('input', render);

    Array.prototype.forEach.call(document.querySelectorAll('.sample'), function (btn) {
      btn.addEventListener('click', function () {
        els['prompt-input'].value = btn.getAttribute('data-sample') === 'schema' ? SAMPLE_SCHEMA : SAMPLE_SYSTEM;
        render();
      });
    });
    els['clear-prompt'].addEventListener('click', function () { els['prompt-input'].value = ''; render(); });

    var sel = els['model-select'];
    window.TT_MODELS.forEach(function (m) {
      var o = document.createElement('option');
      o.value = m.id;
      o.textContent = m.name + (m.status === 'legacy' ? ' (legacy)' : '') + ' — $' + m.in.toFixed(2) + '/$' + m.out.toFixed(2);
      sel.appendChild(o);
    });
    sel.value = state.settings.model;
    sel.addEventListener('change', function () { state.settings.model = sel.value; saveStore(); render(); });

    ['calls-day', 'days-month', 'out-tokens', 'cache-hit'].forEach(function (id) {
      els[id].value = { 'calls-day': state.settings.calls, 'days-month': state.settings.days, 'out-tokens': state.settings.out, 'cache-hit': state.settings.cache }[id];
      els[id].addEventListener('input', function () {
        state.settings[{ 'calls-day': 'calls', 'days-month': 'days', 'out-tokens': 'out', 'cache-hit': 'cache' }[id]] = Number(els[id].value);
        saveStore(); render();
      });
    });
    els['batch-opt'].checked = !!state.settings.batch;
    els['batch-opt'].addEventListener('change', function () { state.settings.batch = els['batch-opt'].checked; saveStore(); render(); });

    els['toggle-edit'].addEventListener('click', function () {
      state.editPrices = !state.editPrices;
      if (!state.editPrices) { state.prices = {}; saveStore(); }
      render();
    });
    els['cmp-body'].addEventListener('change', function (e) {
      var inp = e.target;
      if (!inp || !inp.getAttribute || !inp.getAttribute('data-price')) return;
      var id = inp.getAttribute('data-price'), kind = inp.getAttribute('data-kind');
      var v = parseFloat(inp.value);
      if (!isFinite(v) || v < 0) { render(); return; }
      state.prices[id] = state.prices[id] || {};
      state.prices[id][kind] = v;
      saveStore();
      render();
    });
    els['cmp-body'].addEventListener('click', function (e) {
      var tr = e.target.closest ? e.target.closest('tr[data-model]') : null;
      if (!tr) return;
      if (e.target.getAttribute && e.target.getAttribute('data-price')) return;
      state.settings.model = tr.getAttribute('data-model');
      sel.value = state.settings.model;
      saveStore(); render();
    });

    ['r-filler', 'r-dedupe', 'r-space', 'r-unicode', 'r-articles'].forEach(function (id) {
      els[id].addEventListener('change', render);
    });
    els['cmpr-in'].addEventListener('input', render);
    els['copy-out'].addEventListener('click', function () { copyText(els['cmpr-out'].value, els['copy-out']); });
    els['dl-out'].addEventListener('click', function () {
      var blob = new Blob([els['cmpr-out'].value], { type: 'text/plain;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'prompt-compressed.txt';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
    });

    Array.prototype.forEach.call(document.querySelectorAll('[data-copy]'), function (btn) {
      btn.addEventListener('click', function () { copyText(btn.getAttribute('data-copy'), btn); });
    });

    els['scroll-pay'].addEventListener('click', function () {
      var box = document.querySelector('.paybox');
      if (box) box.scrollIntoView({ block: 'start' });
      document.getElementById('tx-hash').focus({ preventScroll: true });
    });
    els['verify-btn'].addEventListener('click', runVerify);
    els['tx-hash'].addEventListener('keydown', function (e) { if (e.key === 'Enter') runVerify(); });
    els['download-pack'].addEventListener('click', downloadPack);

    /* restore unlock */
    try {
      var rec = JSON.parse(localStorage.getItem(LS_UNLOCK) || 'null');
      if (rec && rec.hash) { showUnlocked(rec); els['tx-hash'].value = rec.hash; }
    } catch (e) { /* ignore */ }

    buildWalletLinks();
  }

  function boot() {
    cacheEls();
    loadStore();
    if (ADS_ENABLED) {
      Array.prototype.forEach.call(document.querySelectorAll('.ad-slot'), function (el) {
        el.classList.add('live');
        el.removeAttribute('aria-hidden');
      });
    }
    bind();
    renderPayDetail();
    applyLang(document.documentElement.lang === 'ko' ? 'ko' : 'en');
    if (!els['prompt-input'].value) {
      els['prompt-input'].value = SAMPLE_SYSTEM;
      els['cmpr-in'].value = SAMPLE_SYSTEM;
      render();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
