---
title: "전체 경력·프로젝트·학술 기록"
---

<h1 id="경력기술서">경력 기술서</h1>

<div id="detail-aws" class="company-heading">
  <img src="/assets/images/company/aws.svg" alt="AWS logo tile" loading="lazy">
  <h2>Amazon Web Services (AWS) <small>2022.04~재직중 · 재택근무 · 4년 2개월</small></h2>
</div>
- 회사소개 : 글로벌 최대 규모 퍼블릭 클라우드 서비스 제공 기업
- Analytics 부서
- 직책 : Cloud Support Engineer II (2023.10~현재) / Cloud Support Engineer (2022.04~2023.10)
- 역할 : Amazon OpenSearch Service L3 SME (사내 Tier-3 인증) · Korea Region Quality Program Champion

### 담당 업무
- AWS Analytics 서비스 (Amazon OpenSearch, Amazon Kinesis, Amazon QuickSight) 에 대한 기술 지원 제공
- 분산 시스템, 데이터 파이프라인, 성능 최적화 관련 복잡한 고객 문제 진단 및 해결
- AWS 서비스 팀과 협업하여 서비스 관련 이슈 에스컬레이션 및 장기 해결책 구현
- 분석 아키텍처, 쿼리 최적화, 데이터 수집 모범 사례 가이드 제공
- OpenSearch 인덱싱, 쿼리 성능, 클러스터 스케일링 관련 문제 진단 및 해결
- 실시간 분석 및 시각화 솔루션 아키텍처 권장사항 제공

### 주요 성과·도구
- **CHBP (Case Handling Best Practices) Advisor (Kiro 기반 케이스 품질 모니터)**<br>고객 케이스와 내부 서비스팀 escalation 티켓에서 핸들링 기준 이탈·진행상황 누락을 탐지해 매니저에게 다음 조치가 담긴 요약, 엔지니어에게 개인 케이스 일일 알림을 발송. 온콜 스크린샷 OCR, 매니저 체인 lookup, 영문 escalation 메일 생성을 하나의 흐름으로 통합. 한국에서 시작해 일본·대만·ANZ 매니저 요청으로 확장했고 **Korea Support Engineering 품질 사례 2회 선정(2026.07, 2026.11)**
- **AWS Countdown Premium(CDP) 리전 마이그레이션 (2026.11 종료)**<br>리전 이전 OpenSearch 담당. 복제 계획을 실제 도메인과 대조해 검증하고, 테스트 환경에서 전제조건을 재현하는 과정에서 공개 문서 오류를 발견. 컷오버 1주 전 런북을 검토하고 프로덕션 컷오버를 모니터링해 **서버 오류 0건** 확인
- **ELB log-analysis tool migration**<br>dependency deprecation에 맞춰 사내 로그 분석 도구를 이전하고 팀 워크플로 복구
- **AWS Countdown Premium 한국어 플레이북**<br>한국 리전 runbook 작성·유지

### 주요 인정/승급
- 2023.05 **Amazon OpenSearch Service SME**<br>전 세계 escalation을 처리하는 사내 Tier-3 인증 (accredited member)
- 2023.10 Cloud Support Engineer II 승급
- 2024.12 **AWSome All-Star**<br>AWSome program 최상위 tier, 대규모 OpenSearch production 클러스터 안정화
- 2025.02 **APJ Area of the Year**<br>APJ Support Engineering 리더십 인정
- 2025.12 **APJ Top ~100 Kiro / Q Developer CLI Power User**<br>APJ Support Engineering 조직 내 AWS Developer Tools 팀 선정, MCP·AI agent 개선 캠페인 use-case 기여
- 2026.02 **AWS Certified Solutions Architect – Associate** 취득
- 2026.07 · 2026.11 **Korea Support Engineering 품질 사례 2회 선정**<br>CHBP Advisor 사례

### 사용 기술
- AWS : Amazon OpenSearch Service, Amazon Kinesis, Amazon QuickSight, CloudWatch, S3, EC2, IAM
- 분산 시스템 트러블슈팅, 쿼리 최적화, 데이터 인제스천 파이프라인 설계
- AI 지원 워크플로 구축 : Kiro, Python, 사내 MCP/에이전트 도구
- 영문 기술 커뮤니케이션 및 글로벌 서비스 팀 협업

<div id="detail-cj" class="company-heading">
  <img src="/assets/images/company/cj-olive.svg" alt="CJ OliveNetworks logo tile" loading="lazy">
  <h2>CJ 올리브 네트웍스 <small>2019.07.01~2022.04.30 · 하이브리드 · 2년 10개월</small></h2>
</div>
- 회사소개 : Digital Experience와 신기술 기반 고객 비즈니스 가치를 창출하는 Intelligent ICT 전문기업
- 데이터플랫폼파트, Data Platform Senior Engineer

### 담당 업무
- Bigdata 분석 플랫폼 구축 및 운영, 엔터프라이즈 마이그레이션 주도

### 프로젝트 진행사항

#### IBM Cloud Pak for Data 마이그레이션 (CJ ENM 빅데이터 플랫폼 구축)
- 기간 : 2021 ~ 2022.04
- 개요 : 기존 분석 플랫폼 시스템을 IBM 의 통합 데이터·AI 플랫폼인 Cloud Pak for Data(CP4D) 솔루션과 Kubernetes 의 엔터프라이즈 솔루션 OpenShift 추가로 기존 시스템과 Spring 프레임워크로 구성된 포털 시스템으로 변경
- 담당 업무 :
  - 기존 포털 시스템 분석 및 CP4D 솔루션 API 변경
  - Kubernetes 가상화 환경에서 프로젝트 생성하도록 기존 API 재구성
  - 기존 워크플로 분석 및 개발 시스템 구성
  - MariaDB 테이블 추가 및 기존 테이블 변경 설계/구현
  - IBM / InfraSoft / OpenShift 개발자들과 API 요구사항 정리 및 테스트
- 환경 : IBM Cloud Pak for Data, OpenShift, Kubernetes, Spring, MariaDB

#### 제일제당 BDP HR DB AD 서버 연동
- 개요 : 제일제당 빅데이터 플랫폼(BDP) 의 HR DB 와 AD(Active Directory) 서버 연동 작업

#### 데이터바우처 중고차 가격 예측 시스템 크롤러 개발
- 개요 : 정부 데이터바우처 사업으로 진행된 중고차 가격 예측 시스템의 데이터 수집부 담당
- 환경 : Python (Scrapy)

#### CGV 소셜 데이터 분석서비스 SNS 채널 확장
- 기간 : 2019.07.01 ~ 2020
- 개요 : CGV 소셜 데이터 분석서비스에 새로운 SNS 채널 확장으로 인한 추가 작업 진행
- 담당 업무 : 시스템 현황/구조 분석 진행, QFinder/CGV 소셜데이터분석서비스의 Solr 현황 파악, Solr 데이터 적재공간 부족 이슈 해소, 확장한 SNS 연관어 저장 추가 작업
- 환경 : Solr, Redis, MongoDB, RabbitMQ

#### CJ ENM 시각화 솔루션 구축
- 담당 업무 : multi table 및 view modeling

#### CGV AI Competitor 시스템 모니터링 및 유지보수
- 담당 업무 : AI 기반 경쟁사 분석 시스템 운영, 장애 대응, 유지보수

#### CJ ENM 빅데이터 플랫폼 Tibuzz API 연계 (2019.10)
- 개요 : 하둡 기반 플랫폼 구축 중 OOZIE 워크플로우와 Tibuzz API 호출·JSON 파싱 오류를 수정하고 비식별·클러스터 적재 연결
- 담당 업무 : OOZIE 워크플로우 수정, API 연계 및 적재 로직 구현
- 환경 : OOZIE, Java, Python, Impala

#### 제일제당 식품 키워드 인스타그램 크롤러 · DB 이관 (2020.01)
- 개요 : MongoDB 기반 크롤러 저장소를 HDFS/Hive 구조로 이관하고 적재 코드 변경
- 담당 업무 : 스토리지 이관 및 적재 파이프라인 수정
- 환경 : Python, MongoDB, HDFS, Hive

#### CJ대한통운 송장 데이터 추출 · 큐빅스 업로드 (2020.01~02)
- 개요 : 판매 요구사항에 맞춰 송장 데이터를 추출·변환해 큐빅스(Cubix)에 업로드하고 데이터 구매·가입 승인 관리
- 담당 업무 : Netezza SQL 추출 쿼리 작성, 큐빅스 업로드, 승인 프로세스 운영
- 환경 : Netezza SQL, Cubix

#### LG생활건강 매출·발주 통합관리 시스템 운영·유지보수 (2020.01~)
- 개요 : 인수인계 문서만 남은 상태에서 코드를 파악하고 문서 오류를 수정했으며, DB 적재 이슈 해결과 이베이 채널 증설·인증 방식 변경 대응 유지보수 수행
- 담당 업무 : 코드·문서 정합성 복구, DB 적재 안정화, 이베이 채널 증설 및 인증 방식 유지보수
- 환경 : Spring, DB2, Redis, MySQL, Python

### 사용 기술
- Client : Python, Java
- Server : Linux
- DB : MongoDB, Solr, Redis, Impala, Hive, MariaDB
- Platform : Spring, OpenShift, Kubernetes, IBM Cloud Pak for Data
- Etc : RabbitMQ, Oozie, Hue

### 이직 사유
- 글로벌 클라우드 서비스 회사(AWS)로의 커리어 전환

<div id="detail-gbike" class="company-heading">
  <img src="/assets/images/company/gbike.svg" alt="G.Bike logo tile" loading="lazy">
  <h2>G.Bike <small>2018.06~2019.06</small></h2>
</div>
- 회사소개 : 현재 자동차 중심의 환경인 한국에서 녹색 도시 이동성을 혁신하는 이동 공유 기업이다.
- 개발팀, SW Engineer, Manager

### 담당 업무
- CTO와 2인 개발 체제로 Android/iOS 앱, 백엔드, DB, 관리자 웹·앱을 전 영역 담당
- 기존 블루투스 락 기반 자전거 서비스를 해외 스쿠터 서버 API 호출 기반 플랫폼으로 마이그레이션
- 운전면허 검증 도입, 스쿠터 수거·배치용 관리자 앱(지매니·지매니저) 최초 구축

### 프로젝트 진행사항

#### '지빌리티' 차량 장기간 대여기능 추가
- 기간 : 2019.06.24~ 2019.06.26
- 개요 : 사용자에게 1회성 대여가 아닌 일정 기간동안 대여할 수 있는 기능을 추가. 관련 테이블, 백엔드, 앱 기능 추가 
- 담당 업무 : 관리자웹에 스쿠터 대여기간 설정하는 기능 추가, 이미 대여중인 차량은 다른사람이 앱에서 볼 수 없게 기능 추가, 대여자가 대여한 기간동안 요금이 발생하지 않게 기능 추가, DB 테이블 생성 및 수정
- 환경 : Object-C, Java, iOS, Android, PHP, MySQL

#### '지매니' 현상금 기능 개선
- 기간 : 2019.06.17~ 2019.06.21
- 개요 : 입금 시스템 자동화, 관리자가 사용자의 배치기록 보고 직접 입금하는 기존 시스템에서 시스템이 사용자가 스쿠터 배치할때 자동으로 잔금으로 충전해주는 방식으로 변경. 배치시 현상금이 0원으로 되게끔 수정   
- 담당 업무 : 지매니 기능 수정, 백엔드 기능 수정
- 환경 : Swift, Java, iOS, Android, PHP

#### '지매니' 출금 기능 추가
- 기간 : 2019.06.03~ 2019.06.14
- 개요 : 수거한 지쿠터를 배치한 내역이 있는 Charger가 출금 신청하면 출금 내역 관리하여 관리자가 출금할 수 있도록 하는 기능 추가 
- 담당 업무 : 관리자웹에 출금 신청 기록 확인 기능 추가 , 지매니앱에 출금 신청 기능 추가, 백엔드 관련 기능 추가, DB 신청 기록 테이블 추가
- 환경 : Swift, Java, iOS, Android, PHP, MySQL

#### '지빌리티' 운전면허 검증 기능 추가
- 기간 : 2019.05.13~ 2019.05.31
- 개요 : 운전면허 검증하는 기능 추가, 새로 회원가입하는 유저와 기존 회원가입된 유저가 면허증 추가하는 기능 추가, 면허가 필요한 차량탈 때 면허 있는지 조회하여 필터링하는 기능 추가 
- 담당 업무 : 운전면허 검증 기능 추가 , DB 테이블 생성 및 수정, 백엔드 관련 기능 추가
- 환경 : Object-C, Java, iOS, Android, PHP, Firebase, MySQL

#### '지매니' AOS, iOS 앱 최초 개발
- 기간 : 2019.01~ 2019.05
- 개요 : 스쿠터 소셜 크라우드 펀딩 앱. 저녁시간에 충전기를 구매한 Charger가 스쿠터의 QR코드를 스캔해서 락을 연후 집에 가져가서 충전한 후 집에 가져가면 돈을 버는 앱 1인 개발
- 담당 업무 : REST API 설계, 앱 시나리오 설계, 앱 디자인 및 ui 설계 및 기능 개발, DB 테이블 설계, 관리자 웹페이지 구성
- 환경 : Swift4, Java, iOS, Android, PHP, Firebase, MySQL
- etc : Moya network library
- [지매니(AOS)링크](https://play.google.com/store/apps/details?id=io.gbility.gmany)
- [지매니(iOS)링크](https://itunes.apple.com/kr/app/%EC%A7%80%EB%A7%A4%EB%8B%88-%EC%A7%80%EC%BF%A0%ED%84%B0-%EB%A7%A4%EB%8B%88%EC%A0%B8/id1456216777)

<div class="portfolio-gallery" aria-label="지매니 앱 스크린샷">
  <a href="/assets/portfolio/지매니.png"><img src="/assets/portfolio/지매니.png" alt="지매니 앱 화면 1"></a>
  <a href="/assets/portfolio/지매니2.png"><img src="/assets/portfolio/지매니2.png" alt="지매니 앱 화면 2"></a>
  <a href="/assets/portfolio/지매니3.png"><img src="/assets/portfolio/지매니3.png" alt="지매니 앱 화면 3"></a>
  <a href="/assets/portfolio/지매니4.png"><img src="/assets/portfolio/지매니4.png" alt="지매니 앱 화면 4"></a>
  <a href="/assets/portfolio/지매니5.png"><img src="/assets/portfolio/지매니5.png" alt="지매니 앱 화면 5"></a>
  <a href="/assets/portfolio/지매니6.png"><img src="/assets/portfolio/지매니6.png" alt="지매니 앱 화면 6"></a>
  <a href="/assets/portfolio/지매니7.png"><img src="/assets/portfolio/지매니7.png" alt="지매니 앱 화면 7"></a>
</div>

#### '지빌리티' 스쿠터 대여, 반납 기능 추가
- 기간 : 2018.11 ~ 2018.12
- 개요 :  기존 블루투스락 기반 자전거 서비스를 해외 스쿠터 서버와 통신하는 API 호출 기반 플랫폼으로 마이그레이션해 전동 킥보드 대여·반납 서비스로 확장
- 담당 업무 : REST API 설계, 앱 시나리오 설계, 앱 디자인 및 ui 설계 및 기능 개발, DB 테이블 설계, 관리자 웹페이지 구성
- 환경 : Objective-C, JAVA, iOS, Android, PHP, Firebase, MySQL
- [지빌리티(AOS)링크](https://play.google.com/store/apps/details?id=com.gbike.gbike&hl=ko)
- [지빌리티(iOS)링크](https://itunes.apple.com/kr/app//id1298412977?mt=8)

####  '지매니저' 하이브리드 앱 개발
- 기간 : 2018.10 ~ 2018.11
- 개요 : 관리자가 스쿠터 탐색, 수집 및 배치용도로 사용하는 앱 개발 
- 담당 업무 : REST API 설계, 앱 시나리오 설계, 앱 디자인 및 ui 설계 및 기능 개발, DB 테이블 설계, 관리자 웹페이지 구성
- 사용 기술 : PHP, React Native, HTTP, Git, Javascript, GoogleMap

#### '지빌리티'앱, 백엔드(서버 aws), 클라이언트(안드로이드 앱, 아이폰앱), 관리자웹, 디비 기능 추가 및 유지보수
- 기간 : 2018.06 ~ 현재
- 고장난 자전거 스캔시 자전거 정비중 표시 팝업창 기능 추가
- 회원탈퇴 기능 추가(잔액 조건, 약관, ui 기획 및 개발)
- 관리자웹 지도에서 자전거 위치 이동 기능 추가
- 백그라운드 서비스를 안드로이드 오래오 버전에 대응해 포그라운드 서비스로 변경
- 주차사진 보여주는 기능 구현
- ring 버튼 구성
- 서비스지역 보여주는 기능 추가
- 주차 금지 구역 설정
- 일주일에 한번씩 릴리즈

<div class="portfolio-gallery" aria-label="지빌리티 서비스 지역 및 주차 금지 구역 화면">
  <a href="/assets/portfolio/지빌리티서비스지역1.png"><img src="/assets/portfolio/지빌리티서비스지역1.png" alt="지빌리티 서비스 지역 화면 1"></a>
  <a href="/assets/portfolio/지빌리티서비스지역2.png"><img src="/assets/portfolio/지빌리티서비스지역2.png" alt="지빌리티 서비스 지역 화면 2"></a>
  <a href="/assets/portfolio/주차금지구역1.png"><img src="/assets/portfolio/주차금지구역1.png" alt="지빌리티 주차 금지 구역 화면 1"></a>
  <a href="/assets/portfolio/주차금지구역2.png"><img src="/assets/portfolio/주차금지구역2.png" alt="지빌리티 주차 금지 구역 화면 2"></a>
</div>

<div id="detail-teamnova" class="company-heading">
  <img src="/assets/images/company/teamnova.svg" alt="Teamnova logo tile" loading="lazy">
  <h2>팀노바 <small>2017.07~2018.03 · 9개월</small></h2>
</div>
- 회사소개 : 여행 플랫폼을 개발중인 벤처회사.
- 개발팀, 개발파트장

### 담당 업무
- Android, iOS 앱 개발

### 프로젝트 진행사항

#### ‘포피스(Popiece)’ App. 개발 (Android 개발) 및 운영
- 기간 : 2017.07 ~ 2017.09
- 개요 : 환율계산기, 여행가계부, 무음카메라를 잠금 화면에서 사용할 수 있는 여행 편의 App. 개발 
- 담당 업무 : 앱 개발. 앱 버그 분석 및 수정. 코드리뷰. 개발관련 이슈 의사결정 
- [포피스(AOS)링크](https://play.google.com/store/apps/details?id=com.teamnova.Popiece&hl=ko)
- 상세 개발 내용
1. 환율을 은행에서 가져오는 부분 오류 수정
1. 앱 crash 원인인 메모리 누수 파악 및 수정
#### 사용 기술 : RealmDB, HTTP, JSON, Java, Android Studio, Android 기기 원격 디버깅, Git

#### ‘포피스(Popiece)’ iOS 앱 개발·출시 (iOS 개발)
- 기간 : 2017.09 ~ 2018.03
- 개요 : iOS 팀을 신설해 포피스 iOS 버전을 처음부터 개발하고 출시
-  담당 업무 
1. 포피스 iOS 메인 개발 진행
1. 팀원간 업무 일정 분배 및 조율
1. 아이폰 팀 내 협업 체계 구축을 위한 JIRA 시스템 도입
- 상세 개발 내용
1. JTAppleCalendar를 이용하여 iOS에서 제공하지 않는 달력 UI로 여행 기간 설정 가능
1. 계산기 위젯 개발
1. 서버에서 포피스 앱으로 환율 가져오고 여행 국가 및 인기국가 정보 가져오는 부분 개발
1. XLPagerTabStrip 라이브러리 탭 환경에서 다른 탭으로 화면전환시 데이터 전달하는 부분 구현
1. 여행 국가 설정 화면 및 코드 개발 – TableView, CollectionView 이용
#### 사용 기술 : RealmDB, Swift, Today Widget, HTTP, JTAppleCalendar, Swifty JSON, Pods, Git, Svn

<div class="portfolio-gallery" aria-label="포피스 iOS 앱 스크린샷">
  <a href="/assets/portfolio/image010.jpg"><img src="/assets/portfolio/image010.jpg" alt="포피스 iOS 화면 1"></a>
  <a href="/assets/portfolio/image011.jpg"><img src="/assets/portfolio/image011.jpg" alt="포피스 iOS 화면 2"></a>
  <a href="/assets/portfolio/image012.jpg"><img src="/assets/portfolio/image012.jpg" alt="포피스 iOS 화면 3"></a>
  <a href="/assets/portfolio/image013.png"><img src="/assets/portfolio/image013.png" alt="포피스 iOS 화면 4"></a>
  <a href="/assets/portfolio/image014.png"><img src="/assets/portfolio/image014.png" alt="포피스 iOS 화면 5"></a>
  <a href="/assets/portfolio/image015.png"><img src="/assets/portfolio/image015.png" alt="포피스 iOS 화면 6"></a>
</div>

<div id="detail-diotek" class="company-heading">
  <img src="/assets/images/company/diotek.svg" alt="DioTek logo tile" loading="lazy">
  <h2>㈜디오텍 <small>2013.05~2015.05 · 2년 1개월</small></h2>
</div>
회사소개 : 1999년 3월 31일에 설립된 시스템 소프트웨어 개발 및 공급업 업종의 소프트웨어(필기인식, 전자사전, 모바일OCR) 개발, 공급 사업을 하는 코스닥 기업. 자본금은 110억 2,797만원 매출액은 178억 2,470만원 사원수는 142명.
개발팀, 대리

### 담당업무
- OCR 인식에 관해서 기존에 사용되는 알고리즘들의 특징과 장단점을 파악하여 과제에 사용할 중국어, 일본어, 한국어에 적용 가능한 방법에 대한 연구 및 구현
- 단어 이미지의 필기체, 인쇄체 구분 알고리즘 구현
- 공책 라인 검출/제거 및 글자복원 알고리즘 개발
- 기존 컬러 향상 시 생기는 색상 왜곡현상을 제거하기 위한 새로운 컬러부스트 알고리즘 개발
- 디더링 알고리즘 구현
#### 사용 기술 : Python, C++, Android(JAVA), SVN

- 이직 또는 퇴직 사유 : 전문연구요원 군 복무 만료 이후 자기 역량 계발

<div id="detail-digitalaria" class="company-heading">
  <img src="/assets/images/company/digitalaria.svg" alt="Digital Aria logo tile" loading="lazy">
  <h2>㈜디지탈아리아 <small>2011.12~2013.04 · 1년 5개월</small></h2>
</div>
회사소개 : 2000년 6월 7일에 설립된 시스템 소프트웨어 개발 및 공급업 업종의 전자부품 제조/소프트웨어(임베디드디바이스용 미들웨어, GUI 프레임워크) 개발, 판매, 기술용역 사업을 하는 코스닥 기업. 자본금은 115억 6,847만원 매출액은 144억 9,692만원 사원수는 88명.
개발팀, 연구원

### 담당업무
- 버전 별 렌더링 테스트 자동화 시스템 구현
- 상황인지 기반 스마트 3D 입체 GUI 기술 개발
- KOCCA(한국콘텐츠진흥원) 주관하는 국책과제 Project Manager 담당
- 프로젝트 관리(외주 업체 및 협력 기관)
- 키넥트 기반 모션인식 기술 개발, 싱글 카메라 기반 얼굴인식 및 손가락인식 개발. 
- 안드로이드 기반 음성인식모듈, keyword Extractor 모듈(안드로이드 시스템에서 사용자가 검색한 문자열을 추출)개발

### 스크린샷

<div class="portfolio-gallery portfolio-gallery-wide" aria-label="디지탈아리아 프로젝트 스크린샷">
  <a href="/assets/portfolio/image016.jpg"><img src="/assets/portfolio/image016.jpg" alt="디지탈아리아 프로젝트 화면 1"></a>
  <a href="/assets/portfolio/image017.png"><img src="/assets/portfolio/image017.png" alt="디지탈아리아 프로젝트 화면 2"></a>
  <a href="/assets/portfolio/image018.png"><img src="/assets/portfolio/image018.png" alt="디지탈아리아 프로젝트 화면 3"></a>
</div>

#### 사용 기술 : C++(MFC), Android(Java), Ruby, SVN, Jira, Confluence, Fisheye
- 이직 또는 퇴직 사유 : 경영 악화로 인한 이직. 

----------

<h1 id="사이드프로젝트기술서">사이드프로젝트 기술서</h1>

## [claude-resume](https://github.com/ytkim4558/claude-resume): LLM 요약 기반 Claude Code 세션 피커 (2026.05)
### 기간 : 2026.05.16 ~ 2026.05.17 (2일)
### Claude Code (Anthropic) 의 과거 대화 히스토리를 LLM 요약으로 빠르게 찾고 이어갈 수 있는 두-패널 인터랙티브 TUI 도구

### 주요 기능
- 좌측 세션 리스트, 우측 전체 대화를 동시에 보여주는 두-패널 UI
- 백그라운드 스레드에서 `claude -p` subprocess 를 호출해 과거 세션별 핵심 내용을 LLM 으로 요약하고 결과 캐시
- 긴 대화 파일을 직접 열지 않아도 "어떤 작업을 했던 세션인지" 요약만 보고 바로 찾을 수 있는 검색/탐색 UX 제공
- 정렬·표시용 timestamp 가 파일 mtime 이 아닌 JSONL 내부 메시지 timestamp 기준 → 요약 생성이 정렬 순서에 영향 주지 않음
- 자기 호출 세션 자동 필터 (요약 프롬프트에 마커 삽입으로 재귀 방지)
- Windows CMD / PowerShell 양쪽 호환, UTF-8 강제로 한글 인코딩 보존

### 설계 결정
- 별도 LLM API 키 없이 Claude Code 자체를 subprocess 로 호출 → 추가 비용 0
- Textual (Python) 으로 모던 TUI 구성, 메모리/스레드 안전한 UI 갱신
- 세션 핸드오프는 임시 파일 경유 (TUI 가 stdout 점유하는 문제 회피)

### 사용 기술
- Python 3.13, Textual 8.x, PowerShell, CMD 배치, subprocess, ThreadPoolExecutor, JSONL 파싱

### 링크
- [코드 리포](https://github.com/ytkim4558/claude-resume)
- [상세 설계 문서](https://github.com/ytkim4558/claude-toolkit/blob/main/docs/tools/claude-resume.md)

## [claude-toolkit](https://github.com/ytkim4558/claude-toolkit): Claude Code 워크플로 스킬 모음 (2026.05~)
### 반복되는 작업을 Claude Code 의 자체 스킬로 묶어 재사용 가능하게 만든 도구 모음

### 포함된 스킬
- **linkedin-update**<br>LinkedIn 포스트 / 프로필 섹션 초안을 한·영 양식으로 생성하고 복붙 가능한 마크다운 + 게시 체크리스트로 출력. 컨텐츠 자동화의 현실적 제약(LinkedIn API 권한 제한) 을 인정하고 "준비물 차려서 손에 쥐어주는" 워크플로로 설계
- **firefly-prompt**<br>Adobe Firefly 가 잘 알아듣는 영문 프롬프트(주제 + 스타일 + 구도 + 조명) 로 변환. 부정 표현 약점, 30단어 제한 등 모델 특성을 패턴화

### 설계 원칙
- API 가 닫혀있거나 권한이 비싼 영역(LinkedIn, Adobe Enterprise)에는 자동 게시 시도 대신 "고품질 초안 + 게시 체크리스트" 패턴으로 우회
- 본인 메모리 시스템과 연계해 본명/필명 채널별 톤·용어 자동 분리

### 사용 기술
- Claude Code SKILL 정의 (마크다운 + YAML 메타데이터), AskUserQuestion, 메모리 연동

### 링크
- [코드 리포 + 위키](https://github.com/ytkim4558/claude-toolkit)

## [codex-resume](https://github.com/ytkim4558/codex-resume): OpenAI Codex CLI 세션 검색/재개 도구 (2026.05)
### 기간 : 2026.05.17
### OpenAI Codex CLI 의 로컬 세션 로그를 검색하고 선택한 세션으로 이어갈 수 있게 만든 Windows 친화형 도구

### 주요 기능
- `%USERPROFILE%\.codex\sessions` 아래의 Codex JSONL 로그를 직접 스캔
- `session_meta`, `user_message`, `response_item`, `event_msg` 레코드를 파싱해 세션 ID, 작업 디렉터리, 첫 사용자 요청, 최근 응답 preview 추출
- `doctor`, `list`, `list --json`, `index`, `resume <session-id>` 명령 제공
- 외부 npm 의존성 없이 Node.js 기본 모듈만으로 동작하는 키보드 기반 picker 구현
- 선택한 세션을 `codex resume <session-id>` 로 handoff

### 설계 결정
- Codex CLI 의 native resume 기능은 그대로 사용하고, 탐색성과 preview 품질을 보완하는 얇은 도구로 설계
- 파일 mtime 대신 JSONL 내부 timestamp 를 사용해 정렬 기준을 안정화
- `<environment_context>` 같은 bootstrap 메시지는 제목/preview 에서 제외해 실제 사용자 요청이 먼저 보이도록 처리

### 사용 기술
- Node.js, JavaScript ES Modules, PowerShell/CMD wrapper, JSONL 파싱, Windows 경로 처리

### 링크
- [코드 리포](https://github.com/ytkim4558/codex-resume)
- [상세 설계 문서](https://github.com/ytkim4558/claude-toolkit/blob/main/docs/tools/codex-resume.md)

## 초기 안드로이드 사이드 프로젝트 (2016 ~ 2017)


<p>모바일 개발 입문기에 만든 Android 사이드 프로젝트들.</p>

<h3 id="detail-hotdealppom">HotDealppom (핫딜뽐): 사용자 관심사 기반 상품 추천 (2016.12 ~ 2017.06)</h3>
<ul>
<li><b>기간</b>: 2016.12 ~ 2017.06 (설계 12주, 개발 8주)</li>
<li><b>시스템 구성</b>: 안드로이드 앱 + 서버(상품 정보 수집/저장/분석)</li>
<li><b>주요 기능</b>: 11번가/쿠팡/뽐뿌에서 유저 관심사 기반 상품 리스트 수집·추천 / 상품 클릭 시 상세 화면</li>
<li><b>사용 기술</b>: Scrapy, Android, Volley, Google API, Firebase API, PHP, Nginx, Glide API, MariaDB, Hadoop, Flume, KoNLPy</li>
</ul>
<iframe width="560" height="315" src="https://www.youtube.com/embed/VqLyBLSEtoQ" frameborder="0" allowfullscreen></iframe>
<div class="portfolio-gallery" aria-label="HotDealppom 스크린샷">
  <a href="/assets/portfolio/image025.png"><img src="/assets/portfolio/image025.png" alt="HotDealppom 화면 1"></a>
  <a href="/assets/portfolio/image026.png"><img src="/assets/portfolio/image026.png" alt="HotDealppom 화면 2"></a>
  <a href="/assets/portfolio/image027.png"><img src="/assets/portfolio/image027.png" alt="HotDealppom 화면 3"></a>
  <a href="/assets/portfolio/image028.png"><img src="/assets/portfolio/image028.png" alt="HotDealppom 화면 4"></a>
</div>

<h3 id="detail-bikenavi">BikeNavi: Android 자전거 네비게이션 (2016.09 ~ 2016.11, 10주)</h3>
<ul>
<li><b>사용 기술</b>: Android, Volley, Google API, Google Maps API, Tmap API, Facebook API, 카카오 서비스 API, Glide API, PHP, MySQL</li>
</ul>
<p><b>시연 영상</b></p>
<p>로그인:</p>
<iframe width="560" height="315" src="https://www.youtube.com/embed/twEFkv44Kwk" frameborder="0" allowfullscreen></iframe>
<p>메인 기능:</p>
<iframe width="560" height="315" src="https://www.youtube.com/embed/LR_fLXNpb2Y" frameborder="0" allowfullscreen></iframe>
<p>실제 라이딩에서 어플 활용:</p>
<iframe width="560" height="315" src="https://www.youtube.com/embed/NqDWp3VmwBI" frameborder="0" allowfullscreen></iframe>
<div class="portfolio-gallery" aria-label="BikeNavi 스크린샷">
  <a href="/assets/portfolio/image019.jpg"><img src="/assets/portfolio/image019.jpg" alt="BikeNavi 화면 1"></a>
  <a href="/assets/portfolio/image020.png"><img src="/assets/portfolio/image020.png" alt="BikeNavi 화면 2"></a>
  <a href="/assets/portfolio/image021.png"><img src="/assets/portfolio/image021.png" alt="BikeNavi 화면 3"></a>
  <a href="/assets/portfolio/image022.png"><img src="/assets/portfolio/image022.png" alt="BikeNavi 화면 4"></a>
  <a href="/assets/portfolio/image023.png"><img src="/assets/portfolio/image023.png" alt="BikeNavi 화면 5"></a>
</div>

<h3>그룹주소록: 그룹 단위로 관리할 수 있는 안드로이드 연락처 어플</h3>
<iframe width="560" height="315" src="https://www.youtube.com/embed/60rDdIGMNBw" frameborder="0" allowfullscreen></iframe>
----------

<h1 id="자격사항">자격 사항</h1>

- **AWS Certified Solutions Architect – Associate**<br>(Amazon Web Services, 발행 2026.02 · 만료 2029.02)
- **Amazon OpenSearch Service (formerly Amazon Elasticsearch Service) Subject Matter Expert**<br>(Amazon Web Services, 2023.05)
- 듀오링고 영어 유창성: 중급 (추정치) (Duolingo, 2016.03)
- OCP 10g (ORACLE, 2009.09 · 만료 2016.03)
- 정보처리기사 (한국산업인력공단, 2009.06.01) 자격번호 : 09201011975K
- 워드프로세서 2급 (대한상공회의소, 2008.08.05) 자격번호 : 00-12-018012

----------

<h1 id="언어및병역사항">언어 및 병역 사항</h1>

- 한국어 : 원어민 (Native)
- 영어 : Professional Working, TOEIC 755 (2010.03), OPIC IM1 (2022.02), 듀오링고 중급 (2016.03)
- 일본어 : 초급 (Elementary)
- 병역 : 전문연구요원 병역특례 (2012.02.21 ~ 2015.02.20) 병과 : 175101 군별 : 육군, 계급 : 이병

----------

<h1 id="수상경력">수상 경력</h1>

- **Korea Support Engineering 품질 사례 2회 선정**, Amazon Web Services (Korea Support Engineering), 2026.07 · 2026.11 (CHBP Advisor)
- **APJ Top ~100 Kiro / Q Developer CLI Power User**, AWS APJ Support Engineering, 2025.12
- **APJ Area of the Year**, AWS APJ Support Engineering, 2025.02
- **AWSome All-Star**, Amazon Web Services, 2024.12
- 장려상, 알고리즘 구현, 한국산업기술대학교, 2008.11.20

----------

<h1 id="학력">학력</h1>

- **한양대학교 대학원 컴퓨터공학과 석사 4.14/4.50**<br>(2010년 3월 ~ 2012년 2월)
  - 국방과학연구소 프로젝트 참여 : "클러터 환경에서 장애물에 의한 가림표적 추적 및 다중 표적 추적기법 연구", "적외선 대역의 비균질 클러터 환경 분리/추적 기법 연구"
  - C언어 프로그래밍 수업 교육 조교
- **한국산업기술대학교 컴퓨터공학과 학사 4.24/4.5**<br>(2006년 3월 ~ 2010년 2월)
  - 졸업작품 : "실시간 스트리밍 기반의 교내방송시스템 (Real-time Streaming based Campus Broadcast System)"
- 동북고등학교 (2002년 3월 ~ 2005년 2월)

----------

<h1 id="학술및연구활동">학술 및 연구활동</h1>

## 연구활동
- "클러터 환경에서 장애물에 의한 가림표적 추적 및 다중 표적 추적기법 연구", 국방과학 연구소, 2010.08.01 ~ 2012.12.31
- "적외선 대역의 비균질 클러터 환경 분리/추적 기법 연구”, 국방과학 연구소, 2009.06.15 ~ 2011.12.31

## 학술활동
- "Target Segmentation Using 2D Histogram In Infrared Images", International Technical Conference on Circuits/Systems, Computers and Communications (ITC-CSCC), pp. 418-419, July 2010. 
- "스테레오 영상의 효율적인 특징점 정합", 대한전자공학회 신호처리합동학술대회, Vol.24, pp.459-461, 2011.9 
- "스테레오 영상에서의 개선된 특징 정합 기법", 대한전자공학회 하계종합학술대회, Vol.34, pp.970-973, 2011.6 
- "삼각형의 닮은꼴을 이용한 특징점 정합", 신호처리 합동학술대회, Vol.23 No.1, pp.387-389, 2010.10 
- "고주파 증폭을 이용한 영상의 해상도 향상 기법", 대한전자공학회 하계학술대회, 제33권 1호, pp.443-444, 2010.6 
- "삼각형의 닮음 조건에 기반한 특징점 정합", 한국정보기술학회논문지, ISSN 1598-8619, 제8권 제12호, pp.91-100, 2010.12 

## 특허
- 특허명: 정합쌍 분류장치 및 방법(출원번호:10-2010-0136555, 출원등록
- 특허명: 문자 인식 장치 및 방법 (출원번호: 10-2014-0088574)

## 프로그램
- 소프트웨어명: 스테레오 매칭 프로그램 (출원번호: 2011-01-121-007638)
- 소프트웨어명: 삼각형 닮음에 기반한 특징점 정합 프로그램 (출원번호: 2010-01-163-007452)

----------

<h1 id="자기소개서">자기소개서</h1>

AWS Cloud Support Engineer II 로서 클라우드 분석과 고객 솔루션을 중심으로,
IT 업계에서 10년 이상의 다양한 개발·플랫폼 경험을 보유하고 있습니다.

OpenSearch, Kinesis, QuickSight 등 AWS 서비스 전문성을 바탕으로, 대규모
분산 시스템 문제 해결과 데이터 워크플로우 최적화에 강점을 갖고 있습니다.

IBM Cloud Pak for Data 를 OpenShift 환경에 통합하는 엔터프라이즈급 마이그
레이션 프로젝트를 주도하며, 분석 플랫폼 현대화와 운영 효율성을 향상시킨
경험이 있습니다.

과거에는 모바일 애플리케이션 개발(iOS/Android), 컴퓨터 비전 기반 이미지
처리, 데이터 플랫폼 구축, 백엔드/API 개발 등 다양한 기술 분야에서 프로젝
트를 수행하며 폭넓은 역량을 쌓았습니다.

개발자, 인프라 엔지니어, 비즈니스 이해관계자 등 다양한 팀과의 협업을 통해
고성과 프로젝트를 기한 내 완수한 경험이 있으며, 비즈니스 인사이트와 혁신
을 이끄는 확장성·신뢰성·보안성을 갖춘 시스템 구축에 열정을 가지고 있습니다.

**핵심 기술**: AWS Cloud, OpenSearch, Data Analytics, Big Data Platform, MySQL/MariaDB, Linux, CI/CD
**추가 경험**: 모바일 앱 개발, 컴퓨터 비전, 백엔드/API 개발, 데이터베이스 설계

----------

## 업무의 경험을 쌓다
- 병역특례 전문연구요원으로 (주)디지탈아리아 입사
- 엔진 코어 개발팀에서 Jira, Svn, 라이브러리 포팅 및 버그 수정 경험
- 국책과제 TF팀에서 한국콘텐츠진흥원에서 주관하는 "상황인지 기반 스마트 3D입체 GUI 기술 개발" 프로젝트의 PM 담당
- (주)디오텍 입사하여 단어 이미지에 대해 11가지 feature구한 후, 유전자 알고리즘을 이용하여 최적의 feature 조합을 구함. 최적의 feature 조합으로 단어가 필기체인지 인쇄체인지를 분류하는 알고리즘을 구현
- 노트에 쓰여 있는 텍스트 인식을 효율적으로 하기 위한 라인 검출 및 제거 후 글자복원 알고리즘 개발
- 기존 컬러 향상 시 생기는 색상 왜곡 현상을 제거하기 위한 새로운 컬러부스트 알고리즘을 개발
- 기존 디더링 알고리즘 튜닝

## 풀 스택 개발자 및 빅데이터 전문가에 도전하다
- 서버나 빅데이터, DB 분야를 공부하기 위해, 1년여간 안드로이드, PHP, 빅데이터를 이용한 프로젝트를 직접 기획 및 작품 제작. 

## iOS 세계에 도전하다
- 팀노바에 입사 후 플레이스토어에 런칭 준비중이던 여행 도우미 안드로이드 어플인 포피스의 개발 및 버그 수정 
- 포피스 iOS 팀이 신설되고 그 팀을 리딩하면서 직접 개발 진행.

## 모빌리티 백엔드와 빅데이터로 확장하다
- 지바이크에서 스쿠터 소셜 크라우드 펀딩 앱 (iOS/Android) 신규 개발, 백엔드 + 관리자웹까지 풀스택 운영
- CJ 올리브 네트웍스에서 빅데이터 분석 플랫폼 구축 및 운영, IBM Cloud Pak for Data + OpenShift 기반의 엔터프라이즈 분석 플랫폼 마이그레이션 주도
- Solr, MongoDB, Redis, Impala, Hive, RabbitMQ 등 빅데이터 서비스 생태계 다수 경험

## 글로벌 클라우드 엔지니어로 진화하다
- 2022년 4월 Amazon Web Services 입사, Cloud Support Engineer (Analytics) 시작
- 2023년 5월 Amazon OpenSearch Service SME (사내 Tier-3 인증)
- 2023년 10월 Cloud Support Engineer II 승급
- 2024년 12월 AWSome All-Star, 2025년 2월 APJ Area of the Year, 2025년 12월 APJ Top ~100 Kiro / Q Developer CLI Power User
- 2026년 2월 AWS Certified Solutions Architect – Associate 취득
- 2026년 7월·11월 Korea Support Engineering 품질 사례 2회 선정 (CHBP Advisor)
- OpenSearch L3 SME로 글로벌 enterprise 고객의 복잡한 분산 시스템 문제 해결 및 아키텍처 권장사항 제공
- AWS Countdown Premium(CDP) 리전 마이그레이션에서 OpenSearch 담당(복제 계획 검증, 테스트 재현, 프로덕션 컷오버 서버 오류 0건)
- 영문 기술 커뮤니케이션 및 글로벌 서비스 팀과의 협업 경험 축적


</details>
