const THEME_SCRIPT = `(function(){try{var d=document.documentElement;d.classList.add('js');var t=localStorage.getItem('theme');var dark=t==='dark'||(t!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);d.classList.toggle('dark',dark);d.style.colorScheme=dark?'dark':'light';var mac=/Mac|iPhone|iPad/.test(navigator.platform)||navigator.userAgent.indexOf('Mac')!==-1;d.classList.toggle('os-mac',mac);}catch(e){}})();`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />;
}
