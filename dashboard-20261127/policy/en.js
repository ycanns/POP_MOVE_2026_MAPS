/* Translations for the policy maps. The source scenario identifiers, metrics and
   region codes remain unchanged when the display language changes. */
(() => {
  'use strict';
  const modes = {
    '전남 데이터센터': 'Jeonnam data centers',
    '창원 AI 제조': 'Changwon AI manufacturing',
    '강원 디지털헬스': 'Gangwon digital health'
  };
  for (const rate of ['+1', '-1', '+0.1', '-0.1', '+0.5', '-0.5']) {
    modes['출생아 수 연 ' + rate + '%'] = 'Births ' + rate + '% per year';
  }
  const metrics = {
    '인구 차이': 'Population difference',
    '순이동 배분 차이': 'Net migration difference',
    '기준 인구': 'Baseline population',
    '가정 인구': 'Scenario population',
    '기준 유입 배분': 'Baseline inflow allocation',
    '가정 유입 배분': 'Scenario inflow allocation',
    '기준 유출 배분': 'Baseline outflow allocation',
    '가정 유출 배분': 'Scenario outflow allocation',
    '기준 순이동 배분': 'Baseline net migration',
    '가정 순이동 배분': 'Scenario net migration',
    '인구': 'Population',
    '유입 배분': 'Inflow allocation',
    '유출 배분': 'Outflow allocation',
    '순이동 배분': 'Net migration allocation'
  };
  const legends = {
    '인구 차이 · 명 · 대칭로그, 선형구간 ±1, 범위 ±1,000 (초과값 끝색)':
      'Population difference · People · Symmetric log scale, linear within ±1 · Colors saturate at ±1,000',
    '순이동 배분 차이 · 슬롯 사건 · 대칭로그, 선형구간 ±0.1, 범위 ±100 (초과값 끝색)':
      'Difference in allocated net migration · Moves · Symmetric log scale, linear within ±0.1 · Colors saturate at ±100',
    '이동 배분 차이 · 슬롯 사건 · 대칭로그, 선형구간 ±0.1, 범위 ±100 (초과값 끝색)':
      'Difference in allocated moves · Symmetric log scale, linear within ±0.1 · Colors saturate at ±100',
    '격자 인구 · 명 · 로그 0.01~100,000, 0은 흰색, 초과값 끝색':
      'People per cell · Log scale from 0.01 to 100,000 · White indicates zero · Values above 100,000 share the highest color',
    '격자 이동 배분 · 슬롯 사건 · 로그 0.01~6,000, 0은 흰색, 초과값 끝색':
      'Moves allocated per cell · Log scale from 0.01 to 6,000 · White indicates zero · Values above 6,000 share the highest color',
    '순이동 배분 · 슬롯 사건 · 대칭로그, 선형구간 ±1, 범위 ±1,200 (초과값 끝색)':
      'Allocated net migration · Moves · Symmetric log scale, linear within ±1 · Colors saturate at ±1,200',
    '인구 차이 · 명 · 대칭로그 (±1,000, 선형 ±1)':
      'Population difference · People · Symmetric log scale (±1,000, linear within ±1)',
    '순이동 배분 차이 · 이동자 슬롯 사건 · 대칭로그 (±100, 선형 ±0.1)':
      'Difference in allocated net migration · Moves · Symmetric log scale (±100, linear within ±0.1)',
    '인구 · 명 · 로그 (0.01~100,000, 0은 흰색)':
      'Population · People · Log scale (0.01–100,000, white indicates zero)',
    '순이동 배분 · 이동자 슬롯 사건 · 대칭로그 (±1,200, 선형 ±1)':
      'Allocated net migration · Moves · Symmetric log scale (±1,200, linear within ±1)',
    '유입·유출 배분 · 이동자 슬롯 사건 · 로그 (0.01~6,000, 0은 흰색)':
      'Allocated inflows and outflows · Moves · Log scale (0.01–6,000, white indicates zero)'
  };
  const words = {
    ...modes, ...metrics, ...legends,
    '정책 가정별 공간 민감도': 'Spatial sensitivity to policy assumptions',
    '지도 화면': 'Map views',
    '전국 지도': 'National map',
    '두 지도 비교': 'Map comparison',
    '지역별 지도': 'Regional map',
    '전국 격자 지도': 'National grid map',
    '전국 격자 지도:': 'National grid map ·',
    '가정': 'Scenario',
    '연도': 'Year',
    '지표': 'Metric',
    '이전 연도': 'Previous year',
    '다음 연도': 'Next year',
    '연도 재생': 'Play years',
    '일시정지': 'Pause',
    '시도 윤곽선': 'Province boundaries',
    '시도 명칭': 'Province names',
    '선택 가정의 시뮬레이션': 'Scenario settings',
    '기준 전망:': 'Baseline ·',
    '선택한 가정:': 'Scenario ·',
    '비교 격자 지도': 'Grid map for comparison',
    '기준 대비 변화량 (가정 − 기준)': 'Change from baseline (scenario − baseline)',
    '기준 대비 차이 지도': 'Difference from baseline',
    '지역별 상세 지도 비교': 'Compare regional maps',
    '시나리오별 가정, 연도, 지표 및 지역 선택': 'Choose the scenario, year, metric and area separately for each map.',
    '선택 항목을 두 줄로 배치': 'Each map has two rows of controls.',
    '시나리오 A 선택': 'Scenario A settings',
    '시나리오 B 선택': 'Scenario B settings',
    '지역별 지도 설정': 'Regional map settings',
    '시도': 'Province',
    '시군구': 'Municipality',
    '시도 전체': 'All municipalities',
    '시군구 윤곽선': 'Municipal boundaries',
    '시군구 명칭': 'Municipal names',
    '시나리오 A': 'Scenario A',
    '시나리오 B': 'Scenario B',
    '공통 범례': 'Shared scale',
    '시나리오 A 범례': 'Scenario A scale',
    '시나리오 B 범례': 'Scenario B scale',
    '시나리오 가정': 'Scenario assumptions',
    '출생아 수: 기준 경로에 2025년부터 연 ±0.1%, ±0.5%, ±1% 복리 적용':
      'From 2025, the scenarios adjust baseline births by ±0.1%, ±0.5% or ±1% a year, compounded annually.',
    '출생아 수의 기준 대비 차이를 누적하고 이후 매년 99.5% 잔존 가정':
      'Differences in births accumulate. Each year, 99.5% of the previous difference carries forward.',
    '각 시도 내부에서 기준 격자 인구 비중에 따라 배분':
      'Within each province or metropolitan city, cells receive a share proportional to their baseline population.',
    '후속 출생 및 인구이동은 별도 반영하지 않음':
      'The calculation excludes any subsequent changes in births or migration.',
    '대상 지역: 전남 해남·장성, 경남 창원 의창구, 강원 원주·춘천':
      'The industry scenarios cover Haenam and Jangseong in Jeonnam, Uichang-gu in Changwon, Gyeongnam, and Wonju and Chuncheon in Gangwon.',
    '대상 업종의 사업체·종사자 수: 2025년 1.67%에서 2030년 10%까지 증가한 뒤 유지하는 가정':
      'The assumed increase in establishments and workers in the target industries rises from 1.67% in 2025 to 10% in 2030 and stays at 10% thereafter.',
    '관측 종사자 수의 1%에 해당하는 인구를 매년 대상 지역으로 이동시키는 가상 재배치':
      'Each year, the scenario relocates a population equal to 1% of the observed workforce to the target areas.',
    '대상 지역 밖에서 같은 인구를 차감해 전국 인구 총량 유지':
      'The same number of people is deducted from other areas to keep the national population unchanged.',
    '종사자 자료의 연도별 결측과 사업장·거주지의 차이는 별도 고려 필요':
      'Workforce records have gaps in some years. People may also live and work in different places.',
    '사망과 후속 이동은 미반영, 권역 간 이동량은 고정':
      'The scenario excludes subsequent deaths and moves and holds interregional flows constant.',
    '기준 인구: 2024년 공표 시도 추계 총량에 맞춘 조건부 경로':
      'The baseline population follows the provincial and metropolitan population totals in the projections published in 2024.',
    '경계 교차, 대표지역 대체, 모집단 차이 및 장기 전망의 불확실성 고려':
      'Allow for cells that cross boundaries, cells assigned to a representative area, differences in population coverage and uncertainty in long-term projections.',
    '공식 시군구 추계나 정책의 인과효과와 구분':
      'These scenarios do not provide official municipal projections or estimates of causal policy effects.',
    '해석 주의': 'Interpreting the maps',
    '가정에 따른 조건부 전망': 'Results depend on the assumptions selected.',
    '권역 유입·유출은 고정하고 격자 인구 비중에 따라 배분':
      'Regional inflows and outflows stay fixed. Each cell receives a share proportional to its population.',
    '격자 간 이동을 직접 예측한 결과나 공식 시군구 추계와 구분':
      'The maps do not predict moves between individual cells or provide official municipal projections.',
    '시나리오별 시도 총량은 공식 기준과 다를 수 있음':
      'Scenario totals for provinces and metropolitan cities may differ from official projections.',
    '• 대상 지역의 2024년 관련 업종 관측 종사자 수의 1%를 매년 유입하는 가정 • 종사자 자료 결측에 따른 이전 규모의 불확실성 • GAT 권역 간 이동량 고정':
      '• Annual inflow equals 1% of the workers recorded in the target industries in the area in 2024.\n• Missing workforce records make the scale of relocation uncertain.\n• Interregional flows from the GAT model remain fixed.',
    '지도 파일을 불러오지 못함. 인터넷 연결 확인 필요.': 'Could not load the map. Check your connection.',
    '차이 지도 파일을 불러오지 못함. 인터넷 연결 확인 필요.': 'Could not load the difference map. Check your connection.',
    '시도 경계 파일을 불러오지 못함.': 'Could not load provincial boundaries.',
    '지역 지도 격자 크기 불일치': 'The regional grid dimensions do not match.',
    '선택 항목을 찾지 못함': 'The selected option is unavailable.',
    '지도를 불러오는 중.': 'Loading map…',
    '지역 지도 또는 경계 자료를 불러오지 못함. 연결 확인 후 다시 선택 필요.':
      'Could not load the regional map or boundaries. Check your connection and select the area again.'
  };
  function dynamic(s, place) {
    let match = /^(\d{4})년$/.exec(s);
    if (match) return match[1];
    match = /^• 확대 범위: (.+)에 겹치는 격자 ([\d,]+)개$/.exec(s);
    if (match) return '• ' + match[2] + ' grid cells intersect ' + place(match[1]);
    match = /^(공통 범례|시나리오 [AB] 범례) · (.+)$/.exec(s);
    if (match && legends[match[2]]) return words[match[1]] + ' · ' + legends[match[2]];
    match = /^(.+) · (\d{5})$/.exec(s);
    if (match) return place(match[1]) + ' · ' + match[2];
    // The image alt text does not use the separators in the visible map title.
    match = /^(\d{4})년 (.+) 격자 지도$/.exec(s);
    if (match) {
      for (const [ko, en] of Object.entries(modes)) {
        const metric = metrics[match[2].slice(ko.length + 1)];
        if (metric && match[2].startsWith(ko + ' ')) return [match[1], en, metric + ' grid map'].join(' · ');
      }
    }
    // National, regional and comparison headings, including accessible canvas descriptions.
    if (/(^| · )\d{4}년 · /.test(s)) {
      const suffix = / (지도 불러오는 중|격자 지도|지도)$/.exec(s);
      const title = suffix ? s.slice(0, -suffix[0].length) : s;
      const parts = title.split(' · ').map(part => {
        if (Object.hasOwn(words, part)) return words[part];
        if (/^\d{4}년$/.test(part)) return part.slice(0, 4);
        return place(part);
      });
      if (suffix) parts.push(suffix[1] === '지도 불러오는 중' ? 'Loading map…' : 'Grid map');
      return parts.join(' · ');
    }
    return s;
  }
  const style = document.createElement('style');
  style.textContent = `
    html:lang(en) #tab-national label, html:lang(en) .compare-options label{max-width:100%;white-space:normal}
    html:lang(en) #tab-national select, html:lang(en) .compare-options select{max-width:100%}
    html:lang(en) .compare-switches, html:lang(en) .year-buttons{flex-wrap:wrap}
    html:lang(en) .regional-options{grid-template-columns:repeat(12,minmax(0,1fr))}
    html:lang(en) .regional-options>label{grid-column:span 5}
    html:lang(en) .regional-options>label:nth-child(2){grid-column:span 2}
    html:lang(en) .regional-options>label:nth-child(4){grid-column:span 3}
    html:lang(en) .regional-options>.regional-switches{grid-column:span 4}
    html:lang(en) .regional-options select{font-size:13px;padding-inline:4px}
    @media(max-width:1100px) and (min-width:801px), (max-width:630px){
      html:lang(en) .regional-options{grid-template-columns:repeat(2,minmax(0,1fr))}
      html:lang(en) .regional-options>label:nth-child(n), html:lang(en) .regional-options>.regional-switches{grid-column:auto}
    }
  `;
  document.head.appendChild(style);
  window.MapI18n.register(words, dynamic);
})();
