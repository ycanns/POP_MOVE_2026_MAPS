/* English labels for the district maps, timeline, selected region and interpretation notes. */
(() => {
  'use strict';

  const combined = '세종·청주·공주 통합분석권역';
  const combinedName = 'Sejong–Cheongju–Gongju (combined region)';
  const region = (name, place) => name === combined ? combinedName : place(name);

  window.MapI18n.register({
    '전국 시군구별 순이동 전망 비교': 'Net Migration by District',
    '기간': 'Period',
    '2001~2052년': '2001–2052',
    '공간': 'Geography',
    '227개 공통 권역': '227 analysis regions',
    '대상': 'Coverage',
    '전체, 20~39세, 65세 이상': 'All ages, 20–39 and 65+',
    '관측 집계로, 세 지도에 동일한 관측값 표시': 'All three maps show the same observed net migration.',
    '2024년 관측과 예측 비교 · 인구 예측에 2024년 5월 공표 추계 적용': '2024 observations and forecasts · The population adjustment uses projections released in May 2024.',
    '2023년까지의 이동 정보를 활용한 조건부 전망': 'Conditional projections based on migration data through 2023',
    '전국 총인구': 'National population',
    '년 ·': ' · ',
    '확정인구': 'Final figures',
    '2023년부터 중위추계': 'Medium projection from 2023',
    '국가데이터처 · 2022년 기준': 'Ministry of Data and Statistics · 2022 base year',
    '2001년부터 2052년까지의 전국 총인구 추이': 'National population, 2001–2052',
    '5,000만 명': '50 million',
    '지도 연도': 'Map year',
    '2001년': '2001',
    '2023년 추계 시작': 'Projections from 2023',
    '2052년': '2052',
    '연령집단': 'Age group',
    '전체 연령': 'All ages',
    '20~39세': '20–39',
    '65세 이상': '65+',
    '색상 범위': 'Color scale',
    '동일 연도·패널 공통': 'Shared across maps',
    '전체 기간 공통': 'Shared across all years',
    '연도 재생': 'Play years',
    '일시정지': 'Pause',
    '기존 재귀 예측': 'Recursive forecast',
    '전국 인구이동 전망 시나리오': 'Population-adjusted scenario',
    '예측 시나리오 대비 기존 재귀 예측의 차이': 'Difference (scenario − recursive forecast)',
    '관측 순이동': 'Observed net migration',
    '· 동일 색상 범위 적용': '· All maps use the same color scale.',
    '· 순유출(−), 순유입(+) · 단위: 연간 이동 사건 수': '· Net outflow (−), net inflow (+) · Moves per year',
    '선택 권역': 'Selected region',
    '선택 권역의 기존 재귀 예측과 인구이동 전망 시나리오 시계열': 'Net migration over time in the selected region, including the recursive forecast and population-adjusted scenario',
    '· 관측: 검정 / 기존: 회색 점선 / 인구 예측: 파랑': '· Observed (black) · Recursive forecast (dashed gray) · Population-adjusted scenario (blue)',
    [combined]: combinedName,
    '두 지도의 계산 방식': 'How the projections are calculated',
    '기존 재귀 예측:': 'Recursive forecast.',
    '최근 관측된 인구이동 자료로 첫해 이동량을 예측한 뒤, 매년 예측한 이동량을 다음 해 입력으로 사용': 'The first year uses recent migration observations. Each subsequent year uses the previous year’s forecast.',
    '인구이동 전망 시나리오:': 'Population-adjusted scenario.',
    '시도별 장래인구추계의 출발지역·연령별 인구 규모 변화율을 이동량에 적용': 'Migration flows are adjusted for the projected population growth rate of each age group in the province or metropolitan city of origin.',
    '예측 시나리오 대비 기존 재귀 예측의 차이 지도: 예측 시나리오에서 기존 재귀 예측 순이동을 뺀 값': 'The difference map shows net migration in the scenario minus net migration in the recursive forecast.',
    '결과 해석': 'Interpreting the results',
    '시도별 성·연령 중위 추계의 증가율을 출발지에 적용': 'The adjustment uses growth rates from the medium population projection by sex and age for each province or metropolitan city of origin.',
    '출생, 사망, 국제이동: 공식 추계에 반영된 값으로 별도 가감 없음': 'The adjustment uses the births, deaths and international migration already included in the official projections.',
    '공식 추계의 거주인구와 국내 이동 사건의 모집단 차이 존재': 'The official population projections count residents. Domestic migration statistics count moves.',
    '시도 내부 인구 분포 고정, 군위 편입 및 세종·청주·공주 통합 고려': 'Population shares within each province or metropolitan city are held constant. The analysis accounts for the transfer of Gunwi County and treats Sejong, Cheongju and Gongju as one region.',
    '조건부 전망으로서 시군구 공식 추계 및 정책 효과와 구분': 'These conditional projections are distinct from official district projections and estimates of policy effects.'
  }, (s, place) => {
    // The source writes each SVG title and its accessible name in the same format.
    let m = /^([가-힣·]+ [가-힣·]+) ([−-]?[\d,]+(?:\.\d+)?)$/.exec(s);
    if (m) return region(m[1], place) + ' · ' + m[2];
    m = /^· (.+?) · 관측 (.+)$/.exec(s);
    if (m) return '· ' + region(m[1], place) + ' · Observed ' + m[2];
    m = /^· (.+?) · 기존 (.+?) \/ 인구 예측 (.+)$/.exec(s);
    if (m) return '· ' + region(m[1], place) + ' · Recursive forecast ' + m[2] + ' / Population-adjusted scenario ' + m[3];
    m = /^(\d{4})년 전국 (중위추계 인구|확정인구) ([\d,]+)명$/.exec(s);
    if (m) return m[1] + ', national population, ' + (m[2] === '확정인구' ? 'final figure' : 'medium projection') + ', ' + m[3] + ' people';
    m = /^([\d,]+)명$/.exec(s);
    if (m) return m[1];
    if (/^[가-힣·]+ [가-힣·]+$/.test(s)) return region(s, place);
    return s;
  });
})();
