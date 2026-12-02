import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "../Login/supabase-config.js?v=20261202-1";

const supabaseConfigured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("YOUR_") && SUPABASE_ANON_KEY && !SUPABASE_ANON_KEY.includes("YOUR_");
const supabase = supabaseConfigured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

(() => {
  const toast = document.getElementById('toast');
  const folderInput = document.getElementById('folderInput');
  let toastTimer;

  const authAction = document.getElementById('authAction');
  const profileName = document.getElementById('profileName');
  const profileEmail = document.getElementById('profileEmail');

  function updateAccountUI(session) {
    if (!authAction) return;
    if (session?.user) {
      authAction.textContent = 'Log out';
      authAction.href = '#logout';
      if (profileName) profileName.textContent = 'Signed in';
      if (profileEmail) profileEmail.textContent = session.user.email || 'Your account';
    } else {
      authAction.textContent = 'Log in';
      authAction.href = '../Login/index.html';
      if (profileName) profileName.textContent = 'Developer';
      if (profileEmail) profileEmail.textContent = 'Personal workspace';
    }
  }

  if (supabase) {
    supabase.auth.getSession().then(({ data, error }) => {
      if (!error) updateAccountUI(data.session);
    });
    supabase.auth.onAuthStateChange((_event, session) => updateAccountUI(session));
    authAction?.addEventListener('click', async (event) => {
      if (authAction.getAttribute('href') !== '#logout') return;
      event.preventDefault();
      const { error } = await supabase.auth.signOut();
      if (error) {
        notify('Could not sign out. Please try again.');
        return;
      }
      window.location.replace('../Login/index.html');
    });
  }

  function notify(message) {
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 3200);
  }

  function createStarterFile() {
    const fileName = window.prompt('Name your new HTML file:', 'index.html');
    if (fileName === null) return;
    const safeName = fileName.trim().replace(/[\\/:*?"<>|]+/g, '-');
    if (!safeName) {
      notify('Please enter a valid file name.');
      return;
    }
    const finalName = safeName.toLowerCase().endsWith('.html') ? safeName : safeName + '.html';
    const starter = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My New Page</title>
</head>
<body>
  <h1>Hello, world!</h1>
</body>
</html>
`;
    const blob = new Blob([starter], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = finalName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    notify(finalName + ' is ready to use.');
  }

  function openFolderPicker() {
    if (!('webkitdirectory' in document.createElement('input'))) {
      notify('Folder selection is not supported by this browser. Please use a desktop browser.');
      return;
    }
    folderInput.click();
  }

  document.getElementById('newFileButton').addEventListener('click', createStarterFile);
  document.getElementById('cardNewFile').addEventListener('click', createStarterFile);
  document.getElementById('openFolderButton').addEventListener('click', openFolderPicker);
  document.getElementById('cardOpenFolder').addEventListener('click', openFolderPicker);

  folderInput.addEventListener('change', () => {
    const files = Array.from(folderInput.files || []);
    if (!files.length) return;
    const firstPath = files[0].webkitRelativePath || files[0].name;
    const folderName = firstPath.split('/')[0];
    notify('Selected "' + folderName + '" with ' + files.length + ' file(s).');
  });

  document.getElementById('cardClone').addEventListener('click', () => {
    const repository = window.prompt('Enter the Git repository URL:');
    if (repository === null || !repository.trim()) return;
    notify('Repository URL saved for this session: ' + repository.trim());
  });

  document.getElementById('themeToggle').addEventListener('click', () => {
    document.body.classList.toggle('light');
    const lightMode = document.body.classList.contains('light');
    document.getElementById('themeToggle').setAttribute('aria-label', lightMode ? 'Switch to dark theme' : 'Switch to light theme');
    notify(lightMode ? 'Light theme enabled.' : 'Dark theme enabled.');
  });
})();
