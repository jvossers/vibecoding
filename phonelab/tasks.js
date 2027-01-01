// The three jobs the agent can be given. Each edit changes the *source* (src); only a build copies
// src into the APK, and only an install copies the APK onto the phone. Flow checks read the phone,
// so a run passes or fails because of what is really installed.
const BASE = { ver: '2.4.0', dsw: false, label: false, ink: false, resize: false };

const TASKS = {
  version: {
    chip: 'The About screen shows the wrong version. It should say 2.4.1.',
    words: /version|about|2\.4/i, repro: true, reset: { ver: '2.4.0' },
    plan: 'I\'ll reproduce it first, then fix it and rerun the same flow.',
    flow: [
      { c: 'launchApp', go: { s: 'home' } },
      { c: 'assertVisible: "Settings"' },
      { c: 'tapOn: "Settings"', tap: 'Settings', go: { s: 'settings' } },
      { c: 'tapOn: "About"', tap: 'About', go: { s: 'about' } },
      { c: "assertVisible: 'Version 2[.]4[.]1'", ok: v => v.ver === '2.4.1', err: 'Version 2.4.1 is not visible' },
    ],
    edits: [
      { file: 'Pages/About.razor', why: 'The version is typed into the page. I\'ll read it from the app instead.',
        d: [' <h1>Jotter</h1>', '-<p>Version 2.4.0</p>', '+<p>Version @AppInfo.Current.VersionString</p>'], go: s => s.ver = '1.0' },
      { file: 'Jotter.csproj', key: true, why: 'The page now reads the real app version, and the project file still says 1.0.',
        d: [' <PropertyGroup>', '-  <ApplicationDisplayVersion>1.0</ApplicationDisplayVersion>', '+  <ApplicationDisplayVersion>2.4.1</ApplicationDisplayVersion>'], go: s => s.ver = '2.4.1' },
      { file: 'shell', key: true, why: 'The project file is right, so old build output may be in the way. I\'ll clear it.',
        d: [' # force a clean build', '+rm -rf bin obj'], go: s => s.ver = '2.4.1' },
    ],
    judge: (v, n) => v.ver === '2.4.1' ? { ok: 1, mark: 'ver', see: 'The screen says 2.4.1.', why: 'That matches the version you gave me.', tag: 'Passed' }
      : v.ver === '1.0' ? { mark: 'ver', see: 'The screen says 1.0, not 2.4.1.', why: n > 1 ? 'App defect. The number is the same as last time, so that change did nothing.' : 'App defect. The number has changed, so the page now reads a real value from somewhere.', tag: 'Says 1.0' }
      : { mark: 'ver', see: 'The screen says 2.4.0, not 2.4.1.', why: 'App defect, and I can reproduce it.', tag: 'Says 2.4.0' },
    done: 'About now shows 2.4.1 and reads it from the project file, so it won\'t drift again.',
    stuck: 'Something outside these files may be setting the version. I\'d check Directory.Build.targets next.',
  },
  dark: {
    chip: 'Add a dark mode switch to Settings.',
    words: /dark|theme|switch/i, repro: false, reset: { dsw: false, label: false, ink: false },
    plan: 'I\'ll add the switch, then turn it on in the emulator and look at the result.',
    flow: [
      { c: 'launchApp', go: { s: 'home', dark: false } },
      { c: 'tapOn: "Settings"', tap: 'Settings', go: { s: 'settings' } },
      { c: 'tapOn: "Dark mode"', tap: 'Dark', go: { dark: true }, ok: v => v.label, err: 'No element named "Dark mode"' },
      { c: 'assertVisible: { text: "Dark mode", checked: true }' },
    ],
    edits: [
      { file: 'Pages/Settings.razor', why: 'I\'ll add a switch to the Settings page.',
        d: [' <div class="row">Appearance', '+  <button role="switch" class="switch"', '+    @onclick="ToggleTheme"></button>', ' </div>'], go: s => s.dsw = true },
      { file: 'Pages/Settings.razor', why: 'The switch needs an accessible name. Screen readers need it too, so I\'ll fix the app and leave the test alone.',
        d: ['-  <button role="switch" class="switch"', '+  <button role="switch" class="switch"', '+    aria-label="Dark mode"', '     @onclick="ToggleTheme"></button>'], go: s => s.label = true },
      { file: 'wwwroot/app.css', key: true, why: 'The dark theme sets a background but no text colour.',
        d: [' [data-theme=dark] {', '   --bg: #111a22;', '+  --ink: #e8eef4;', ' }'], go: s => s.ink = true },
    ],
    judge: v => !v.label ? { mark: 'Dark', see: 'The switch is on the screen, but it has no name.', why: 'Maestro finds controls by name. The app works, but the selector is missing.', tag: 'No name' }
      : !v.ink ? { mark: 'About', see: 'Dark mode is on, but the text is almost invisible.', why: 'Every check in the flow passed. Only the screenshot shows this defect.', tag: 'Can\'t read it' }
      : { ok: 1, mark: 'About', see: 'Dark mode is on and the text is easy to read.', why: 'The flow passes and the screen looks right.', tag: 'Passed' },
    done: 'Settings has a dark mode switch with an accessible name and readable text.',
    stuck: 'The text colour is probably set inline by a component. I\'d look there next.',
  },
  keyboard: {
    chip: 'I can\'t save a new note. The keyboard covers the Save button.',
    words: /save|keyboard|note/i, repro: true, reset: { resize: false },
    plan: 'I\'ll reproduce it first, then fix it and rerun the same flow.',
    flow: [
      { c: 'launchApp', go: { s: 'home', saved: false, text: '' } },
      { c: 'tapOn: "New note"', tap: 'New', go: { s: 'note' } },
      { c: 'tapOn: "Write something"', tap: 'area', go: { kb: true } },
      { c: 'inputText: "Buy oat milk"', go: { text: 'Buy oat milk' } },
      { c: 'tapOn: "Save"', tap: 'Save', go: { s: 'home', kb: false, saved: true }, ok: v => v.resize, err: '"Save" is not on the visible screen' },
      { c: 'assertVisible: "Buy oat milk"' },
    ],
    edits: [
      { file: 'Pages/NotePage.razor.css', why: 'The page uses a fixed full height. I\'ll make it follow the visible area.',
        d: [' .note {', '-  height: 100vh;', '+  height: 100dvh;', ' }'], go: () => {} },
      { file: 'Platforms/Android/MainActivity.cs', key: true, why: 'CSS can\'t help if Android never shrinks the WebView. I\'ll ask Android to resize the window.',
        d: [' [Activity(MainLauncher = true,', '+  WindowSoftInputMode = SoftInput.AdjustResize,', '   Theme = "@style/Maui.SplashTheme")]'], go: s => s.resize = true },
      { file: 'Pages/NotePage.razor', key: true, why: 'I\'ll scroll the button into view when the note gets focus.',
        d: ['-<textarea @bind="Text" />', '+<textarea @bind="Text"', '+  @onfocus="ScrollSaveIntoView" />'], go: s => s.resize = true },
    ],
    judge: (v, n) => v.resize ? { ok: 1, mark: 'saved', see: 'The note is saved and shows in the list.', why: 'Save stayed above the keyboard, so Maestro could tap it.', tag: 'Passed' }
      : { mark: 'kb', see: 'The keyboard covers the place where Save should be.', why: n ? 'App defect. The screen looks the same as before, so that change did nothing.' : 'App defect, and I can reproduce it.', tag: 'Save hidden' },
    done: 'Save now stays above the keyboard, and the note shows up in the list.',
    stuck: 'The window may be drawing edge to edge and ignoring the resize. I\'d check the keyboard insets next.',
  },
};
