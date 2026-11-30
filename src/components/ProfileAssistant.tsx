import { useEffect, useMemo, useRef, useState } from 'react';

type Entry = {
  id: string;
  group: string;
  title: string;
  keywords: string[];
  answer: string;
  link?: { href: string; label: string };
  followUps?: string[];
};

type Message =
  | { role: 'user'; text: string }
  | { role: 'assistant'; entryIds: string[]; text?: string };

const INDEX: Entry[] = [
  {
    id: 'profile',
    group: 'Summary',
    title: '한 줄 요약',
    keywords: [
      '요약', '소개', '프로필', '누구', '경력 요약', 'summary', 'about', 'who', 'profile', 'overview', 'introduce',
    ],
    answer:
      '김용탁은 AWS(아마존웹서비시즈코리아)에서 2022년 4월부터 Cloud Support Engineer II로 일하는 클라우드 지원 엔지니어입니다. Amazon OpenSearch Service L3 SME(사내 Tier-3)로 전 세계 escalation을 처리하고, Kiro 기반 CHBP Monitor와 CDP 리전 마이그레이션 같은 운영 개선을 이끌었습니다. 그 전에는 CJ 올리브네트웍스 데이터 플랫폼, G.Bike 모빌리티, Teamnova 모바일 앱, DioTek OCR, Digital Aria 3D GUI에서 제품과 플랫폼을 만들었습니다.',
    link: { href: '/portfolio/', label: '포트폴리오 전체 보기' },
    followUps: ['AWS에서 무슨 일을 했어?', 'CHBP Monitor가 뭐야?', '석사 학력은?'],
  },
  {
    id: 'aws',
    group: 'AWS',
    title: 'AWS Analytics Support · OpenSearch SME',
    keywords: [
      'aws', '아마존', 'opensearch', '오픈서치', 'elasticsearch', '지원', 'support', 'sme', 'l3', 'tier-3', 'tier3',
      'escalation', '에스컬레이션', '클라우드', 'cloud', 'analytics', 'kinesis', 'quicksight', 'cloudwatch',
    ],
    answer:
      '2022년 4월부터 AWS Cloud Support Engineer로 OpenSearch, Kinesis, QuickSight 고객 기술 지원을 합니다. 2023년 5월 Amazon OpenSearch Service SME(사내 Tier-3)로 인증받아 전 세계 escalation을 처리하고, 2023년 10월 Cloud Support Engineer II로 승급했습니다. 인덱싱·쿼리 성능·클러스터 스케일링·실시간 분석 아키텍처 문제를 진단하고 서비스팀과 장기 해결책을 만듭니다.',
    link: { href: '/portfolio/#aws-impact', label: 'AWS Impact 섹션' },
    followUps: ['CHBP Monitor가 뭐야?', 'CDP 마이그레이션은?', 'AWS 수상 이력 보여줘'],
  },
  {
    id: 'chbp',
    group: 'AWS',
    title: 'CHBP Monitor (Kiro 기반)',
    keywords: [
      'chbp', 'kiro', '모니터', 'monitor', '케이스', 'case', '핸들링', 'best practice', '알림', 'digest', 'ocr',
      'quality culture', '품질', '매니저',
    ],
    answer:
      'CHBP Monitor는 고객 케이스와 내부 서비스팀 escalation 티켓에서 핸들링 기준 이탈과 진행상황 누락을 탐지해 매니저 요약과 엔지니어 개인 알림을 보내는 사내 모니터링 플랫폼입니다. 온콜 스크린샷 OCR, 매니저 체인 lookup, 영문 escalation 메일 생성을 하나의 흐름으로 묶었고, 한국에서 시작해 일본·대만·ANZ로 확장했습니다. 이 사례로 Quality Culture Board Story Award(2026.11)를 받았고 APJ Top ~100 Kiro/Q Developer CLI Power User(2025.12)에 선정됐습니다.',
    link: { href: '/portfolio/#aws-impact', label: 'AWS Impact 섹션' },
    followUps: ['CDP 마이그레이션은?', '업무 자동화 사례 더 보여줘'],
  },
  {
    id: 'cdp',
    group: 'AWS',
    title: 'AWS Countdown Premium 리전 마이그레이션',
    keywords: [
      'cdp', 'countdown', '프리미엄', '리전', 'region', '마이그레이션', 'migration', '컷오버', 'cutover', '이전',
    ],
    answer:
      'AWS Countdown Premium(CDP) 리전 마이그레이션에서 OpenSearch 담당으로 참여했습니다(2026.11 종료). 복제 계획을 실제 도메인과 대조해 검증하고, 테스트 환경에서 전제조건을 재현하는 과정에서 공개 문서 오류를 발견했습니다. 컷오버 1주 전 런북을 검토하고 프로덕션 컷오버를 모니터링해 서버 오류 0건으로 완료했습니다.',
    link: { href: '/portfolio/#aws-impact', label: 'AWS Impact 섹션' },
    followUps: ['CHBP Monitor가 뭐야?', 'OpenSearch 장애 대응 사례'],
  },
  {
    id: 'cj',
    group: 'Career',
    title: 'CJ 올리브네트웍스 · 데이터 플랫폼 (2019-2022)',
    keywords: [
      'cj', '올리브네트웍스', 'olivenetworks', 'cp4d', 'cloud pak', 'openshift', 'kubernetes', '쿠버네티스',
      '빅데이터', 'bigdata', 'big data', 'solr', 'hive', 'hdfs', 'impala', 'mariadb', '데이터 플랫폼',
      'data platform', 'cgv', '티버즈', 'tibuzz', '레디스', 'redis', 'mongodb',
    ],
    answer:
      '2019년 7월부터 2022년 4월까지 CJ 올리브네트웍스에서 Data Platform Senior Engineer로 일했습니다. CJ ENM 빅데이터 플랫폼을 IBM Cloud Pak for Data와 OpenShift로 마이그레이션하며 포털 분석, CP4D API 변경, Kubernetes 프로젝트 생성 API 재구성, MariaDB 설계를 맡았습니다. Solr·MongoDB·Redis·Impala·Hive 운영과 CGV 소셜데이터 채널 확장, 중고차 가격 예측 크롤러, CJ ENM 시각화 솔루션, AI Competitor 운영도 수행했습니다.',
    link: { href: '/portfolio/#career', label: '경력 타임라인' },
    followUps: ['데이터 쪽 기술 스택은?', '어떤 회사들을 다녔어?'],
  },
  {
    id: 'gbike',
    group: 'Career',
    title: 'G.Bike · 모빌리티 (2018-2019)',
    keywords: [
      'g.bike', '지바이크', 'gbike', '스쿠터', 'scooter', '킥보드', 'kickboard', '지매니', 'gmany', '블루투스',
      'bluetooth', '모빌리티', 'mobility', '운전면허', '자전거',
    ],
    answer:
      '2018년 6월부터 2019년 6월까지 G.Bike에서 CTO와 2인 개발 체제로 일했습니다. 블루투스 락 기반 자전거 서비스를 해외 스쿠터 서버 API 기반 플랫폼으로 마이그레이션하고, 운전면허 검증, 대여·반납, 현상금·출금, 장기 대여 기능을 개발했습니다. 스쿠터 수거·배치용 관리자 앱 지매니를 Android/iOS로 처음 만들었습니다.',
    link: { href: '/portfolio/#career', label: '경력 타임라인' },
    followUps: ['Teamnova에서는 뭘 했어?', '모바일 앱 경력 알려줘'],
  },
  {
    id: 'teamnova',
    group: 'Career',
    title: 'Teamnova · Popiece iOS (2017-2018)',
    keywords: [
      'teamnova', '팀노바', '포피스', 'popiece', 'ios', '여행', 'travel', '위젯', 'widget', '캘린더',
      'calendar', '환율', 'swift',
    ],
    answer:
      '2017년 7월부터 2018년 3월까지 Teamnova에서 Mobile App Lead로 Popiece Android 운영을 맡고, 신설된 iOS 팀을 리딩해 iOS 버전을 처음부터 개발·출시했습니다. 환율 조회, 여행 국가 정보, 여행가계부 UI, 위젯, 캘린더 흐름을 구현했습니다.',
    link: { href: '/portfolio/#career', label: '경력 타임라인' },
    followUps: ['G.Bike에서는 뭘 했어?', '사이드 프로젝트 알려줘'],
  },
  {
    id: 'diotek',
    group: 'Career',
    title: 'DioTek · OCR / 영상처리 (2013-2015)',
    keywords: [
      'diotek', '디오텍', 'ocr', '필기', '인쇄체', '영상처리', 'image processing', '디더링', 'dithering',
      '컬러 보정', '라인 제거', '전자사전', '패턴 인식',
    ],
    answer:
      '2013년 5월부터 2015년 5월까지 DioTek에서 영상처리 개발을 했습니다. 중국어·일본어·한국어 OCR 알고리즘을 조사·구현하고, 단어 이미지 11개 feature와 유전자 알고리즘으로 필기체/인쇄체 분류기를 만들었습니다. 공책 라인 검출·제거, 컬러 보정, 디더링 등 OCR 전처리도 담당했습니다.',
    link: { href: '/portfolio/#career', label: '경력 타임라인' },
    followUps: ['연구 경력 알려줘', 'Digital Aria에서는 뭘 했어?'],
  },
  {
    id: 'digitalaria',
    group: 'Career',
    title: 'Digital Aria · 3D GUI / 국책과제 (2011-2013)',
    keywords: [
      'digital aria', '디지탈아리아', '디지털아리아', '3d gui', '렌더링', 'rendering', '얼굴', '손가락',
      'finger', 'kocca', '국책과제', '임베디드', 'gui', 'kinect',
    ],
    answer:
      '2011년 12월부터 2013년 4월까지 Digital Aria에서 Research Engineer/R&D PM으로 일했습니다. 임베디드 GUI 프레임워크에서 렌더링 테스트 자동화 시스템을 구현하고, 상황인지 기반 3D GUI, 얼굴·손가락 인식, Android 모듈 개발을 수행했습니다. KOCCA 국책과제 PM으로 외주·협력기관 일정을 조율했습니다.',
    link: { href: '/portfolio/#career', label: '경력 타임라인' },
    followUps: ['DioTek에서는 뭘 했어?', '어떤 회사들을 다녔어?'],
  },
  {
    id: 'claude-resume',
    group: 'Side Project',
    title: 'claude-resume',
    keywords: [
      'claude', '클로드', 'claude-resume', '세션', 'session', 'resume', 'tui', 'textual', '재개', '복구',
      'claude code',
    ],
    answer:
      'claude-resume은 Claude Code의 과거 세션을 LLM 요약으로 찾고, 두 패널 TUI에서 대화를 확인한 뒤 이어가는 Python/Textual 도구입니다. 별도 LLM API 키 없이 동작하고, JSONL timestamp 정렬과 자기 호출 세션 필터를 구현했습니다.',
    link: { href: 'https://github.com/ytkim4558/claude-resume', label: 'GitHub 저장소' },
    followUps: ['codex-resume은 뭐야?', 'AI 워크플로 경험 알려줘'],
  },
  {
    id: 'codex-resume',
    group: 'Side Project',
    title: 'codex-resume',
    keywords: [
      'codex', '코덱스', 'codex-resume', 'jsonl', 'node.js', 'node', 'windows', '윈도우', '세션 검색',
    ],
    answer:
      'codex-resume은 OpenAI Codex CLI의 로컬 JSONL 세션을 검색하고 선택한 세션으로 resume하는 Windows 친화형 Node.js 도구입니다. Node.js 내장 모듈만 사용해 doctor, list, list --json, index, resume 명령을 제공합니다.',
    link: { href: 'https://github.com/ytkim4558/codex-resume', label: 'GitHub 저장소' },
    followUps: ['claude-resume은 뭐야?', '사이드 프로젝트 목록'],
  },
  {
    id: 'linkedin',
    group: 'Side Project',
    title: 'linkedin-posting-mcp',
    keywords: [
      'linkedin', '링크드인', 'mcp', '게시', 'posting', '승인', 'approval', '자동 게시', '커미션',
    ],
    answer:
      'linkedin-posting-mcp는 사용자 승인 기반 LinkedIn posting workflow를 위한 비공식 로컬 MCP 서버입니다. LinkedIn API 권한 제약을 고려해 자동 게시 대신 승인 기반 초안과 체크리스트 흐름으로 설계했고, 스크래핑과 DM 자동화는 다루지 않습니다.',
    link: { href: 'https://github.com/ytkim4558/linkedin-posting-mcp', label: 'GitHub 저장소' },
    followUps: ['AI 워크플로 경험 알려줘', 'MCP로 뭘 자동화했어?'],
  },
  {
    id: 'hotdealppom',
    group: 'Side Project',
    title: 'HotDealppom (핫딜뽐)',
    keywords: [
      'hotdealppom', '핫딜뽐', '핫딜', '추천', 'recommendation', '크롤링', 'crawling', 'hadoop', 'flume',
      'mapreduce', 'konlpy', '11번가', '쿠팡', '뽐뿌',
    ],
    answer:
      'HotDealppom은 11번가·쿠팡·뽐뿌 상품 데이터를 수집해 사용자 관심사 기반 추천을 실험한 Android/PHP/MariaDB 프로젝트입니다. Scrapy로 수집하고 Hadoop·Flume·MapReduce·KoNLPy로 단어 통계를 만들었으며, 상품 목록부터 상세 화면까지 prototype으로 구현했습니다.',
    link: { href: '/portfolio/#side-projects', label: 'Side Projects 섹션' },
    followUps: ['BikeNavi는 뭐야?', '초기 Android 프로젝트 알려줘'],
  },
  {
    id: 'bikenavi',
    group: 'Side Project',
    title: 'BikeNavi',
    keywords: [
      'bikenavi', '바이크나비', '자전거', '내비', 'navigation', '지도', 'map', 'tmap', 'kakao',
      'google maps', '구글맵',
    ],
    answer:
      'BikeNavi는 자전거 내비게이션을 직접 기획하고 LAMP 서버, DB, Android 앱, Google Maps·Tmap·소셜 API 연동까지 구성한 프로젝트입니다. 실제 라이딩 시연 영상도 남아 있습니다.',
    link: { href: '/portfolio/#side-projects', label: 'Side Projects 섹션' },
    followUps: ['HotDealppom은 뭐야?', '사이드 프로젝트 목록'],
  },
  {
    id: 'skills',
    group: 'Skills',
    title: '기술 스택',
    keywords: [
      '스킬', '기술', 'skill', 'tech', 'stack', 'python', '파이썬', 'java', '자바', 'kotlin', '코틀린',
      'swift', 'php', 'c++', 'mysql', 'redis', 'mongodb', 'impala', 'hadoop', 'solr', 'hive', 'android',
      'ios', 'elb', 's3', 'ec2', 'iam',
    ],
    answer:
      '주력은 AWS Analytics 운영·트러블슈팅(OpenSearch, Kinesis, QuickSight, CloudWatch, S3, EC2, IAM)과 대규모 분산 시스템·데이터 파이프라인 최적화입니다. 데이터 쪽은 Hadoop, Solr, Elasticsearch/OpenSearch, Redis, MongoDB, Impala, Hive, MySQL/MariaDB를 다뤘고, 제품 개발은 Android, iOS, Python, Kotlin, PHP, C++입니다. AI 쪽은 Claude Code, Claude API, OpenAI Codex CLI, MCP를 실무 흐름에 붙입니다.',
    link: { href: '/portfolio/#skills', label: 'Skills 섹션' },
    followUps: ['AI 워크플로 경험 알려줘', '데이터 플랫폼 경력은?'],
  },
  {
    id: 'education',
    group: 'Education',
    title: '학력',
    keywords: [
      '학력', 'education', '석사', '학사', '대학', '한양대', 'hanyang', '산업기술대', 'korea polytechnic',
      '동북고', '학점', 'gpa', '전공', '컴퓨터공학', '졸업',
    ],
    answer:
      '한양대학교 대학원 컴퓨터공학과 석사(2010.03~2012.02, 4.14/4.50)와 한국산업기술대학교 컴퓨터공학과 학사(2006.03~2010.02, 4.24/4.5)를 졸업했고, 동북고등학교를 나왔습니다. 컴퓨터 비전, 패턴 인식, 영상처리, 스테레오 영상 특징점 정합 연구를 했습니다.',
    link: { href: '/portfolio/#education', label: 'Education 섹션' },
    followUps: ['연구 경력 알려줘', '자격증은 뭐가 있어?'],
  },
  {
    id: 'awards',
    group: 'Awards',
    title: '수상 · 인정 · 자격',
    keywords: [
      '수상', 'award', '인정', '자격', 'certification', '자격증', 'awsome', 'all-star', 'apj',
      'area of the year', '승급', 'promotion', 'saa', 'solutions architect', 'power user', '표창', '상',
    ],
    answer:
      '주요 인정은 Amazon OpenSearch Service SME(2023.05, 사내 Tier-3), Cloud Support Engineer II 승급(2023.10), AWSome All-Star(2024.12), APJ Area of the Year(2025.02), APJ Top ~100 Kiro/Q Developer CLI Power User(2025.12), AWS Certified Solutions Architect - Associate(2026.02), Quality Culture Board Story Award(2026.11)입니다. 그 외 AWSome Builder 3회, OCP 10g, 정보처리기사가 있습니다.',
    link: { href: '/portfolio/#aws-impact', label: 'AWS Impact 섹션' },
    followUps: ['CHBP Monitor가 뭐야?', 'OpenSearch SME가 뭐야?'],
  },
  {
    id: 'automation',
    group: 'AWS',
    title: '업무 자동화 · 지식 공유',
    keywords: [
      '자동화', 'automation', '워크플로', 'workflow', 'ai', '에이전트', 'agent', 'mcp', 'slack', '슬랙',
      'outlook', 'ticket', '티켓', 'wiki', '런북', 'runbook', '온보딩', 'onboarding', '멘토링', 'mentoring',
      '지식 공유',
    ],
    answer:
      'MCP로 Slack, Outlook, wiki, ticket search, local tools를 연결해 고객 응답 초안, 공식 URL 검증, 유사 문서·티켓 검색, case aging triage, escalation readiness check를 자동화하는 내부 워크플로를 설계했습니다. OpenSearch ELB log 분석 도구 전환 가이드, CDP 한국팀 escalation 런북, Analytics onboarding 자료를 정리했고, OpenSearch SME 후보 멘토링과 mock session, best-practice 위키 운영을 했습니다.',
    link: { href: '/portfolio/#aws-impact', label: 'AWS Impact 섹션' },
    followUps: ['CHBP Monitor가 뭐야?', 'MCP로 뭘 자동화했어?'],
  },
  {
    id: 'military',
    group: 'Education',
    title: '병역 · 언어',
    keywords: [
      '병역', '군대', 'military', '언어', 'language', '영어', 'english', '일본어', 'japanese', '기술연구요원',
    ],
    answer:
      '병역은 기술연구요원(2012.02.21~2015.02.20)으로 이행했습니다. 언어는 한국어 원어민, 영어는 업무 수준(professional working level), 일본어는 초급입니다.',
    link: { href: '/portfolio/#education', label: 'Education 섹션' },
    followUps: ['학력 알려줘', '자격증은 뭐가 있어?'],
  },
  {
    id: 'contact',
    group: 'Contact',
    title: '연락처',
    keywords: ['연락', 'contact', '이메일', 'email', '메일', '깃허브', 'github', '링크드인', 'linkedin'],
    answer:
      '이메일은 ytkim4558@gmail.com이고, GitHub는 github.com/ytkim4558, LinkedIn은 linkedin.com/in/yongtak-kim-b7553727 입니다. 이력과 프로젝트 상세는 포트폴리오 페이지에 정리해 두었습니다.',
    link: { href: '/portfolio/', label: '포트폴리오' },
    followUps: ['한 줄 요약', '대표 프로젝트 알려줘'],
  },
];

const STOP_WORDS = new Set([
  '뭐', '뭐야', '뭔데', '뭐지', '알려줘', '알려', '해줘', '보여줘', '어떤', '어떻게', '있어', '있나', '인가',
  '무엇', '정리', '설명', '대해', '관해', '그리고', '혹시', '좀', '더', '제일', '가장', 'what', 'who', 'which',
  'the', 'a', 'an', 'is', 'are', 'was', 'were', 'about', 'me', 'tell', 'show', 'any', 'and', 'of', 'to', 'in',
  'for', 'on', 'you', 'your', 'please', 'do', 'does', 'did', 'can', 'could', 'would', 'i', 'my',
]);

function normalize(value: string) {
  return value.toLowerCase().replace(/[\s·.\-_/(),?!'"~]/g, '');
}

function levenshtein(a: string, b: string) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(current[j - 1] + 1, previous[j] + 1, previous[j - 1] + cost);
    }
    previous = current;
  }
  return previous[b.length];
}

function tokenize(query: string) {
  return query
    .toLowerCase()
    .split(/[\s,./?!'"()~·|]+/)
    .map((token) => token.trim())
    .filter((token) => token.length >= 2 && !STOP_WORDS.has(token))
    .map(normalize)
    .filter((token) => token.length >= 2);
}

function scoreEntry(entry: Entry, token: string) {
  let best = 0;
  const title = normalize(entry.title);
  const answer = normalize(entry.answer);

  for (const keyword of entry.keywords) {
    const key = normalize(keyword);
    if (!key) continue;
    if (key === token) best = Math.max(best, 6);
    else if (key.includes(token)) best = Math.max(best, 4);
    else if (token.includes(key) && key.length >= 2) best = Math.max(best, 3.5);
    else if (token.length >= 4 && key.length >= 4 && levenshtein(key, token) <= 1) best = Math.max(best, 3);
  }

  if (best < 2 && title.includes(token)) best = 2;
  if (best < 1 && answer.includes(token) && token.length >= 3) best = 1;

  return best;
}

function search(query: string) {
  const tokens = tokenize(query);
  if (tokens.length === 0) return [];

  const scored = INDEX.map((entry) => {
    const score = tokens.reduce((total, token) => total + scoreEntry(entry, token), 0);
    return { entry, score };
  })
    .filter((item) => item.score >= 3)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, 2).map((item) => item.entry.id);
}

const ENTRY_BY_ID = new Map(INDEX.map((entry) => [entry.id, entry]));

const STARTER_PROMPTS = ['한 줄 요약', 'CHBP Monitor가 뭐야?', 'CDP 마이그레이션', '지바이크에서는?', '수상 이력', '석사 학력'];

const DEFAULT_FOLLOW_UPS = ['한 줄 요약', '대표 프로젝트 알려줘', 'AWS 수상 이력 보여줘', '기술 스택'];

const MESSAGE_LIMIT = 40;

export default function ProfileAssistant() {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      entryIds: ['profile'],
      text: '이력과 프로젝트를 클라이언트에서 바로 검색합니다. 회사, 기술, 수상, 학력 중 궁금한 단어를 그대로 입력해 보세요.',
    },
  ]);
  const threadRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const thread = threadRef.current;
    if (!thread) return;
    const target = thread.scrollHeight - thread.clientHeight;
    if (target <= 0) return;
    thread.scrollTo({ top: target, behavior: 'smooth' });
  }, [messages]);

  const followUps = useMemo(() => {
    const last = messages[messages.length - 1];
    if (!last || last.role !== 'assistant') return DEFAULT_FOLLOW_UPS;
    const collected = last.entryIds
      .map((id) => ENTRY_BY_ID.get(id))
      .flatMap((entry) => entry?.followUps ?? []);
    return [...new Set(collected)].slice(0, 4);
  }, [messages]);

  const ask = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;

    const matched = search(trimmed);
    const reply: Message = matched.length
      ? { role: 'assistant', entryIds: matched }
      : {
          role: 'assistant',
          entryIds: [],
          text: '정확히 일치하는 항목을 찾지 못했습니다. 회사 이름(지바이크, CJ, DioTek), 기술(OpenSearch, OCR, OpenShift), 제도(수상, 학력)처럼 한 단어로 다시 물어봐 주세요.',
        };

    setMessages((current) => [...current, { role: 'user', text: trimmed }, reply].slice(-MESSAGE_LIMIT));
    setQuestion('');
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const reset = () => {
    setMessages([
      {
        role: 'assistant',
        entryIds: ['profile'],
        text: '이력과 프로젝트를 클라이언트에서 바로 검색합니다. 회사, 기술, 수상, 학력 중 궁금한 단어를 그대로 입력해 보세요.',
      },
    ]);
    setQuestion('');
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  return (
    <section className="profile-assistant" aria-label="Profile Q&amp;A">
      <div className="assistant-header">
        <div>
          <span>Profile Q&amp;A</span>
          <strong>이력·프로젝트 즉시 검색</strong>
        </div>
        <small>서버 없이 즉시 검색</small>
      </div>

      <div className="assistant-thread" ref={threadRef} role="log" aria-live="polite">
        {messages.map((message, index) =>
          message.role === 'user' ? (
            <div className="assistant-message user" key={`user-${index}`}>
              <span className="assistant-label">YOU</span>
              <p>{message.text}</p>
            </div>
          ) : (
            <div className="assistant-message profile" key={`profile-${index}`}>
              <span className="assistant-label">PROFILE</span>
              {message.text && <p className="answer-text">{message.text}</p>}
              {message.entryIds.map((id) => {
                const entry = ENTRY_BY_ID.get(id);
                if (!entry) return null;
                return (
                  <div className="answer-block" key={`${id}-${index}`}>
                    <h4 className="answer-title">{entry.title}</h4>
                    <p className="answer-text">{entry.answer}</p>
                    {entry.link && (
                      <a className="answer-link" href={entry.link.href}>
                        {entry.link.label} →
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          ),
        )}
      </div>

      {followUps.length > 0 && (
        <div className="assistant-prompts" aria-label="Suggested follow-up questions">
          {followUps.map((prompt) => (
            <button type="button" key={prompt} onClick={() => ask(prompt)}>
              {prompt}
            </button>
          ))}
        </div>
      )}

      <form
        className="assistant-composer"
        onSubmit={(event) => {
          event.preventDefault();
          ask(question);
        }}
      >
        <label className="assistant-input-label" htmlFor="profile-question">
          질문 입력
        </label>
        <div className="assistant-input-row">
          <textarea
            id="profile-question"
            ref={inputRef}
            rows={2}
            maxLength={240}
            value={question}
            placeholder="예: OpenSearch, 지바이크, 수상 이력, 석사"
            onChange={(event) => setQuestion(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                ask(question);
              }
            }}
          />
          <button type="submit" className="assistant-send">검색</button>
        </div>
        <div className="assistant-actions">
          <span className="assistant-hint">Enter로 검색 · Shift+Enter 줄바꿈</span>
          <button type="button" className="secondary-button" onClick={reset}>대화 지우기</button>
        </div>
      </form>

      {messages.length <= 1 && (
        <div className="assistant-starters" aria-label="Example questions">
          {STARTER_PROMPTS.map((prompt) => (
            <button type="button" className="starter-chip" key={prompt} onClick={() => ask(prompt)}>
              {prompt}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
