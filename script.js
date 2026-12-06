const themeToggle = document.querySelector('#theme-toggle');
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
let savedTheme = null;
try {
  savedTheme = localStorage.getItem('codex-guide-theme');
} catch {}
function applyTheme(theme) {
  const isDark = theme === 'dark';
  document.documentElement.dataset.theme = theme;
  themeToggle.textContent = isDark ? '라이트 모드' : '다크 모드';
  themeToggle.setAttribute('aria-pressed', String(isDark));
  themeToggle.setAttribute('aria-label', isDark ? '라이트 모드로 전환' : '다크 모드로 전환');
}
applyTheme(savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : (systemTheme.matches ? 'dark' : 'light'));
themeToggle.addEventListener('click', () => {
  savedTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(savedTheme);
  try {
    localStorage.setItem('codex-guide-theme', savedTheme);
  } catch {}
});
systemTheme.addEventListener('change', event => {
  if (savedTheme !== 'light' && savedTheme !== 'dark') {
    applyTheme(event.matches ? 'dark' : 'light');
  }
});

const appSource = 'https://learn.chatgpt.com/docs/reference/slash-commands';
const developerSource = 'https://learn.chatgpt.com/docs/developer-commands';
const commands = [
  {name:'/status',title:'지금 상태부터 확인하기',description:'현재 대화의 컨텍스트 사용량과 한도를 확인합니다. CLI에서는 모델·권한 정보도 볼 수 있습니다.',category:'01 · 시작하기',platforms:['app','ide','cli'],example:'/status',tip:'예상과 다르게 동작할 때, 현재 세션 상태를 먼저 확인해 보세요.'},
  {name:'/init',title:'프로젝트 규칙 준비하기',description:'프로젝트용 AGENTS.md 초안을 만듭니다. 반복해서 설명할 작업 규칙을 담아두세요.',category:'01 · 시작하기',platforms:['app','ide','cli'],example:'/init',tip:'생성된 초안을 읽고 실제 빌드·검증 방법에 맞게 수정하세요. 기존 파일이 있다면 내용을 먼저 확인하세요.'},
  {name:'/plan',title:'구현 전에 계획 세우기',description:'여러 단계가 필요한 작업을 계획 모드에서 먼저 정리합니다.',category:'02 · 작업하기',platforms:['app','ide','cli'],example:'/plan',tip:'명령을 선택한 뒤 “반응형 소개 페이지를 만들 계획을 세워줘”라고 요청해 보세요. 계획을 확인한 뒤 구현을 요청하세요.'},
  {name:'/model',title:'작업에 맞는 모델 고르기',description:'현재 대화에서 사용할 모델을 선택합니다.',category:'02 · 작업하기',platforms:['app','ide','cli'],example:'/model',tip:'선택 가능한 모델은 계정과 환경에 따라 다릅니다. 실제 메뉴에 표시된 항목을 기준으로 고르세요.'},
  {name:'/ide-context',title:'편집 중인 코드 연결하기',description:'IDE에서 제공하는 자동 컨텍스트 공유를 켜거나 끕니다.',category:'02 · 작업하기',platforms:['app','ide'],example:'/ide-context',tip:'IDE 연결 상태에서 사용하세요. 현재 파일을 바탕으로 질문할 때 공유 상태를 확인하면 편리합니다.'},
  {name:'/review',title:'변경한 코드 검토하기',description:'커밋 전 변경 사항이나 기준 브랜치와의 차이를 검토합니다.',category:'03 · 점검하기',platforms:['app','ide','cli'],example:'/review',tip:'구현 후 실행하세요. 검토 결과와 함께 실제 실행·테스트 결과도 확인하면 좋습니다.'},
  {name:'/diff',title:'실제 변경 내용 살펴보기',description:'터미널에서 현재 Git 변경 내용을 확인합니다.',category:'03 · 점검하기',platforms:['cli'],example:'/diff',tip:'수정된 코드를 직접 읽을 때 유용합니다. 변경 사항이 있는 Git 프로젝트에서 사용하세요.'},
  {name:'/compact',title:'길어진 대화 정리하기',description:'현재 대화의 컨텍스트를 압축해 이어서 작업합니다.',category:'04 · 이어가기',platforms:['app','ide','cli'],example:'/compact',tip:'대화가 길어졌을 때 사용하세요. 중요한 요구사항은 프로젝트 파일에도 남겨두면 다시 확인하기 쉽습니다.'},
  {name:'/fork',title:'다른 방향으로 시도하기',description:'현재 대화를 바탕으로 새 대화를 만들어 다른 접근을 시도합니다.',category:'04 · 이어가기',platforms:['app','ide','cli'],example:'/fork',tip:'앱은 로컬 대화 또는 worktree, IDE는 로컬 대화 복사를 지원합니다. CLI는 현재 대화를 분기합니다.'},
  {name:'/resume',title:'이전 작업 다시 열기',description:'터미널에서 저장된 이전 세션을 선택해 계속합니다.',category:'04 · 이어가기',platforms:['cli'],example:'/resume',tip:'이전 작업의 대화 흐름을 이어갈 때 사용하세요. 앱과 IDE에서는 대화 목록에서 이전 대화를 여세요.'},
  {name:'/mcp',title:'연결된 도구 확인하기',description:'연결된 MCP 서버의 상태를 살펴봅니다.',category:'05 · 확장하기',platforms:['app','ide','cli'],example:'/mcp',tip:'외부 도구가 보이지 않거나 연결 상태가 궁금할 때 확인하세요. 서버 연결 설정과는 별개입니다.'},
  {name:'/skills',title:'전문 작업 방식 불러오기',description:'터미널에서 사용할 스킬을 찾아 적용합니다.',category:'05 · 확장하기',platforms:['cli'],example:'/skills',tip:'앱에서는 입력창에 $를 입력해 스킬을 명시적으로 선택할 수도 있습니다. 이 카드는 /skills 명령의 CLI 지원을 표시합니다.'},
  {name:'/permissions',title:'작업 권한 정하기',description:'승인 없이 허용할 작업 범위를 설정합니다.',category:'06 · 터미널 활용',platforms:['cli'],example:'/permissions',tip:'권한을 바꾸기 전 허용 범위를 확인하세요.'},
  {name:'/config',title:'터미널 환경 설정하기',description:'터미널의 표시와 알림 설정을 찾고 변경합니다.',category:'06 · 터미널 활용',platforms:['cli'],example:'/config',tip:'사용하기 편한 화면과 알림을 설정하세요.'},
  {name:'/keymap',title:'단축키 바꾸기',description:'터미널 단축키를 확인하고 변경합니다.',category:'06 · 터미널 활용',platforms:['cli'],example:'/keymap',tip:'변경한 단축키는 설정 파일에 저장됩니다.'},
  {name:'/new',title:'새 대화 시작하기',description:'CLI를 종료하지 않고 새 대화를 시작합니다.',category:'06 · 터미널 활용',platforms:['cli'],example:'/new',tip:'다른 작업을 시작할 때 사용하세요.'},
  {name:'/rename',title:'대화 이름 정하기',description:'현재 대화의 이름을 변경합니다.',category:'06 · 터미널 활용',platforms:['cli'],example:'/rename',tip:'나중에 찾기 쉬운 이름을 붙이세요.'},
  {name:'/copy',title:'응답 복사하기',description:'응답이나 코드 블록을 골라 복사합니다.',category:'06 · 터미널 활용',platforms:['cli'],example:'/copy',tip:'필요한 부분을 선택해 가져가세요.'},
  {name:'/mention',title:'파일 첨부하기',description:'파일을 대화에 연결합니다.',category:'06 · 터미널 활용',platforms:['cli'],example:'/mention',tip:'명령 뒤에 파일 경로를 입력하세요.'},
  {name:'/ps',title:'실행 중인 작업 확인하기',description:'백그라운드 터미널과 최근 출력을 확인합니다.',category:'06 · 터미널 활용',platforms:['cli'],example:'/ps',tip:'오래 걸리는 작업의 진행을 살펴보세요.'},
  {name:'/stop',title:'백그라운드 작업 멈추기',description:'현재 세션의 백그라운드 터미널을 모두 중지합니다.',category:'06 · 터미널 활용',platforms:['cli'],example:'/stop',tip:'계속 실행할 작업이 없는지 먼저 확인하세요.'},
  {name:'/quit',title:'터미널 세션 끝내기',description:'Codex CLI를 종료합니다.',category:'06 · 터미널 활용',platforms:['cli'],example:'/quit',tip:'작업을 마쳤을 때 사용하세요.'}
];
const labels = {app:'앱',ide:'IDE 확장',cli:'터미널'};
let activeFilter = 'all';
const search = document.querySelector('#search');
const container = document.querySelector('#commands');
function render(){
  const query = search.value.trim().toLowerCase();
  const visible = commands.filter(command => (activeFilter === 'all' || command.platforms.includes(activeFilter)) && `${command.name} ${command.title} ${command.description} ${command.category} ${command.tip}`.toLowerCase().includes(query));
  container.innerHTML = visible.map(command => {
    const index = commands.indexOf(command);
    const source = activeFilter === 'cli' || !command.platforms.includes('app') ? `${developerSource}?surface=${activeFilter === 'ide' ? 'ide' : 'cli'}` : appSource;
    return `<details class="card"><summary class="card-summary"><div class="card-top"><span class="step">LESSON ${String(index+1).padStart(2,'0')}</span><span class="category">${command.category}</span></div><h3>${command.name}</h3><h4>${command.title}</h4><span class="card-toggle" aria-hidden="true"></span></summary><div class="card-content"><p class="description">${command.description}</p><div class="example"><span>CODEX 입력창</span><code>${command.example}</code></div><div class="card-bottom"><div class="badges">${command.platforms.map(platform=>`<span class="badge">${labels[platform]}</span>`).join('')}</div><button class="copy" data-command="${command.name}" aria-label="${command.name} 복사">복사 ↗</button></div><details class="detail"><summary>언제 사용하나요?</summary><p>${command.tip}</p><p><a href="${source}" target="_blank" rel="noreferrer">공식 문서에서 확인 ↗</a></p></details></div></details>`;
  }).join('');
  const count = document.querySelector('#count');
  count.textContent = String(visible.length);
  count.setAttribute('aria-label', `전체 ${commands.length}개 중 ${visible.length}개 명령`);
  document.querySelector('#empty').hidden = visible.length > 0;
}
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click',()=>{
  activeFilter = button.dataset.filter;
  document.querySelectorAll('[data-filter]').forEach(item=>{item.classList.toggle('active',item===button);item.setAttribute('aria-pressed',String(item===button));});
  render();
}));
search.addEventListener('input',render);
document.querySelector('#reset').addEventListener('click',()=>{search.value='';document.querySelector('[data-filter="all"]').click();search.focus();});
let toastTimer;
container.addEventListener('click',async event=>{
  const button = event.target.closest('[data-command]');
  if(!button)return;
  let copied=false;
  try{await navigator.clipboard.writeText(button.dataset.command);copied=true;}catch{
    const field=document.createElement('textarea');field.value=button.dataset.command;field.style.position='fixed';field.style.opacity='0';document.body.append(field);field.select();
    try{copied=document.execCommand('copy');}catch{}field.remove();button.focus();
  }
  const toast=document.querySelector('#toast');
  toast.textContent=copied?`${button.dataset.command} 복사 완료 · Codex 입력창에 붙여넣으세요.`:'복사할 수 없습니다. 카드의 명령을 직접 선택해 복사하세요.';
  toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),3000);
});
render();
