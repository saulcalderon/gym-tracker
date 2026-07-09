import { THEME_STORAGE_KEY } from "@/lib/theme";

/** Inline boot script — applies persisted theme before paint to avoid flash. */
export function ThemeScript() {
  const code = `(function(){try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(t==="dark"||t==="light"){document.documentElement.dataset.theme=t;}else{document.documentElement.dataset.theme="light";}}catch(e){document.documentElement.dataset.theme="light";}})();`;

  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
