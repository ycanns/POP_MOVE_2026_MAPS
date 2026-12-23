/* English labels for the grid maps. Keep the original catalog codes and map URLs. */
(() => {
  'use strict';
  const age = {
    '전체': 'All ages',
    '20~39세': '20–39',
    '65세 이상': '65+',
    '20대': '20–29',
    '30대': '30–39'
  };
  const measure = { '유입': 'Inflows', '유출': 'Outflows', '순이동': 'Net migration' };
  const labels = {
    ...age, ...measure,
    '2052 격자단위 인구이동 예측': 'Grid-level migration projections to 2052',
    '227개 권역의 유입과 유출을 격자 인구 비중으로 배분한 조건부 전망':
      'Projected inflows and outflows for 227 regions, allocated by each grid cell’s share of the regional population',
    '격자 간 이동을 직접 예측한 결과나 공식 시군구 추계와 구분':
      'These estimates do not represent direct forecasts of moves between cells or official municipal projections.',
    '연령집단별로 별도 추정한 이동 전망 결과임': 'Separate migration projections for each age group',
    '표시 단위는 이동건 수이며 특정 시점의 거주인구와 구분':
      'Figures count moves over a year. Resident counts refer to a point in time.',
    '연도': 'Year',
    '연령집단': 'Age group',
    '연령': 'Age',
    '지표': 'Metric',
    '이전 연도': 'Previous year',
    '다음 연도': 'Next year',
    '연도 재생': 'Play years',
    '일시정지': 'Pause',
    '시도 윤곽선 표시': 'Province boundaries',
    '시도 명칭 표시': 'Province names',
    '시군구 윤곽선 표시': 'Municipal boundaries',
    '시군구 명칭 표시': 'Municipal names',
    '지도 화면': 'Map views',
    '전체 지도': 'All maps',
    '순이동 크게 보기': 'Net migration in detail',
    '두 지도 비교': 'Map comparison',
    '지역별 지도': 'Regional map',
    '유입 지도': 'Inflow map',
    '유출 지도': 'Outflow map',
    '순이동 지도': 'Net migration map',
    '연도별 순이동 격자 지도': 'Annual net migration by grid cell',
    '순이동 격자 지도': 'Net migration by grid cell',
    '• 시도 경계: 2025년 6월 30일 기준': '• Provincial boundaries as of June 30, 2025',
    '• 각 지도에서 연도, 연령집단과 유입·유출·순이동 선택':
      '• Select a year, age group and migration metric for each map.',
    '• 동일 지표에는 동일한 색상 범위 적용': '• Maps of the same metric use the same color scale.',
    '왼쪽 비교 지도': 'Left comparison map',
    '오른쪽 비교 지도': 'Right comparison map',
    '• 유입·유출과 순이동은 색상과 변환 방식이 달라 지표 간 색의 진하기 직접 비교에 주의':
      '• Inflows and outflows use a different color scale and transformation from net migration. Compare shading only within the same scale.',
    '시도·시군구별 격자 지도': 'Grid map by province and municipality',
    '시도': 'Province',
    '시군구': 'Municipality',
    '시도 전체': 'All municipalities',
    '자료구축 및 사용상 유의사항': 'Data and interpretation',
    '경계에 걸친 격자는 각 권역의 배분값을 합산하며, 격자 간 직접 이동이나 이동 원인은 제시하지 않음':
      'Cells on a boundary combine allocations from each region they overlap. The map does not show routes between cells or reasons for moving.',
    '시도 인구총량은 국가데이터처 장래인구추계 기준으로 정산':
      'Population totals match the provincial projections of the Ministry of Data and Statistics.',
    '주민등록 이동 사건과 거주인구는 모집단의 차이가 있을 수 있으며 출생·사망은 이동량에 별도 반영하지 않음':
      'Registered moves and resident counts may cover different populations. Migration figures exclude separate adjustments for births and deaths.',
    '시도 경계를 불러오지 못했습니다. 연결을 확인하고 새로고침해 주세요.':
      'Could not load provincial boundaries. Check your connection and reload the page.',
    '지도 파일을 불러오지 못했습니다. 인터넷 연결을 확인하고 다시 선택해 주세요.':
      'Could not load the map. Check your connection and select the area again.',
    '지역 지도 목록을 불러오지 못했습니다. 이 화면은 HTTP 또는 GitHub Pages에서 열어 주세요.':
      'Could not load the region list. Open this page through a web server or GitHub Pages.',
    '선택 지점이 속한 권역의 출발지역': 'Origins of projected inflows to the selected region',
    '지도 지점 또는 지역 목록에서 선택 / 전체 유입 대비 상위 10개 출발 권역 표시 / 나머지 출발 권역 미표시':
      'Select a point on the map or choose a destination from the list. Only the ten leading origins by share of total inflows are available.',
    '선택 공통 권역 전체의 이동 전망 / 격자 간 이동경로와 구분 / 참고 행정경계와 통합 권역의 범위 차이':
      'Projections cover the full destination region. Lines represent flows between regions. Some regions combine several administrative areas.',
    '지역 선택': 'Destination',
    '지도에 표시할 출발 권역': 'Origins to show',
    '상위 10개': 'Top 10',
    '상위 5개': 'Top 5',
    '지역을 선택하세요': 'Select a destination',
    '권역 간 이동 자료 불러오는 중': 'Loading regional migration data…',
    '출발 권역별 예측 이동량': 'Projected inflow shares by origin',
    '순이동 격자 지도. 마우스로 지점을 선택하거나 아래 지역 선택 목록을 이용하세요.':
      'Net migration by grid cell. Click the map or choose a destination from the list below.',
    '권역 간 이동 자료를 불러올 수 없음': 'Regional migration data could not be loaded.',
    '지도 지점 또는 지역 목록에서 선택': 'Select a point on the map or choose a destination from the list.',
    '선택 지역에 대응하는 공통 권역 없음': 'No analysis region matches this selection.',
    '선택한 연도 또는 집단의 자료 없음': 'No data for this year or age group.',
    '출발 권역별 전망을 불러오는 중': 'Loading projections by origin…',
    '선택 권역 유입 전망에서 비중이 큰 출발 권역': 'Leading origins by share of projected inflows',
    '해당 조건의 양수 유입 전망 없음': 'No positive inflows projected for this selection.',
    '선택한 연도와 집단의 출발 권역 자료 없음': 'No origin data for this year and age group.',
    '참고 경계가 겹치는 지점: 아래 지역 목록에서 선택':
      'Boundaries overlap here. Choose a destination from the list below.',
    '참고 경계 안의 지역을 선택': 'Select a point inside a regional boundary.'
  };

  // The same text patterns are used for titles, image descriptions and live announcements.
  function translate(s, place) {
    let m = s.match(/^(\d{4})년$/);
    if (m) return m[1];
    m = s.match(/^순이동 · 대칭로그 \(±([\d.,]+), 선형 구간 ±1\)$/);
    if (m) return 'Net migration · Symmetric log scale (±' + m[1] + ', linear within ±1)';
    m = s.match(/^유입·유출 · 로그 \(0\.01 ~ ([\d.,]+), 0은 흰색\)$/);
    if (m) return 'Inflows and outflows · Log scale (0.01–' + m[1] + ', white for zero)';
    m = s.match(/^(?:(.+?) · )?(\d{4})년 · (전체|20~39세|65세 이상|20대|30대) · (유입|유출|순이동)$/);
    if (m) return [m[1] && place(m[1]), m[2], age[m[3]], measure[m[4]]].filter(Boolean).join(' · ');
    m = s.match(/^(?:(.+?) )?(\d{4})년 (전체|20~39세|65세 이상|20대|30대) (유입|유출|순이동) 격자 배분 지도$/);
    if (m) return [m[1] && place(m[1]), m[2], age[m[3]], measure[m[4]] + ' by grid cell'].filter(Boolean).join(' · ');
    m = s.match(/^(.+?)( · \d{5}| \(\d{5}\))$/);
    if (m) return place(m[1]) + m[2];
    m = s.match(/^(\d{4})년 · (.+?) 선택 · 공통 권역 (.+)$/);
    if (m) return [m[1], 'Selected area — ' + place(m[2]), 'Analysis region — ' + place(m[3])].join(' · ');
    m = s.match(/^(.+?): ([\d.,]+%)$/);
    if (m) return (/^권역 \d+$/.test(m[1]) ? m[1].replace('권역', 'Region') : place(m[1])) + ' · ' + m[2];
    m = s.match(/^• 표시: 상위 (\d+)개 출발 권역 중 (\d+)개 \/ 비율:/);
    if (m) return '• Showing ' + m[2] + ' of the top ' + m[1] + ' origins. Shares use total projected inflows to the selected region. Dots mark reference points for each region.';
    return s;
  }

  const style = document.createElement('style');
  style.textContent = [
    'html:lang(en) .filters, html:lang(en) .region-controls, html:lang(en) .compare-controls {font-size:14px}',
    'html:lang(en) .filters label, html:lang(en) .region-controls label, html:lang(en) .compare-controls label {min-width:0; max-width:100%}',
    'html:lang(en) .view-tabs button, html:lang(en) .filters #play {font-size:14px}',
    'html:lang(en) .origin-selection select, html:lang(en) .region-controls select {max-width:100%; min-width:0}',
    'html:lang(en) .origin-explorer ol li {break-inside:avoid}',
    'html:lang(en) .notice li, html:lang(en) .usage-notes li {line-height:1.5}',
    'html:lang(en) .province-overlay text {font-size:7px}',
    '@media(max-width:440px){html:lang(en) .year-buttons {flex-wrap:wrap}}'
  ].join('\n');
  document.head.appendChild(style);
  window.MapI18n.register(labels, translate);
})();
