// Sign-in for pages that change the game. Overlays and read-only pages never sign in.
// Each phone signs in once and stays signed in. Who may save is enforced by Firestore rules, not by this screen.
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

let auth = null;

const CSS = `
  #signin { position: fixed; inset: 0; z-index: 9999; background: #05070b; display: none; overflow-y: auto; padding: 16px; box-sizing: border-box;
    font: 700 20px Arial, sans-serif; color: #fff; }
  #signin.on { display: flex; }
  #signin form { margin: auto; width: 100%; max-width: 420px; border: 3px solid #00ffd0; border-radius: 10px; padding: 16px; box-shadow: 0 0 14px rgba(0,255,208,0.4); background: #0e1118; }
  #signin h2 { margin: 0 0 6px; font-size: 26px; color: #ffd960; letter-spacing: 2px; }
  #signin p { margin: 0 0 12px; font-weight: 400; font-size: 18px; line-height: 1.3; }
  #signin label { display: block; margin: 10px 0 4px; font: 700 20px Arial, sans-serif; letter-spacing: 0; text-transform: none; color: #fff; }
  #signin input { width: 100%; box-sizing: border-box; font: 700 22px Arial, sans-serif; padding: 12px; border-radius: 8px; border: 2px solid #fff; background: #000; color: #fff; }
  #signin button { width: 100%; margin-top: 16px; font: 700 24px Arial, sans-serif; padding: 14px; border-radius: 8px; border: 2px solid #fff; background: #0a7d2c; color: #fff; }
  #signinMsg { min-height: 1.3em; margin-top: 12px; color: #ff6b6b; }`;

const MESSAGES = {
  'auth/invalid-credential': 'Wrong email or password.',
  'auth/wrong-password': 'Wrong email or password.',
  'auth/user-not-found': 'Wrong email or password.',
  'auth/invalid-email': 'That email address doesn\u2019t look right.',
  'auth/too-many-requests': 'Too many tries. Wait a minute and try again.',
  'auth/network-request-failed': 'No internet connection.',
  'auth/configuration-not-found': 'Sign-in isn\u2019t turned on in Firebase yet.',
  'auth/operation-not-allowed': 'Sign-in isn\u2019t turned on in Firebase yet.'
};

function build(title) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const box = document.createElement('div'); box.id = 'signin';
  box.innerHTML = `<form autocomplete="on"><h2>${title}</h2><p>Sign in once on this phone. It stays signed in.</p>
    <label for="signinEmail">Email</label><input id="signinEmail" type="email" autocomplete="username" required>
    <label for="signinPass">Password</label><input id="signinPass" type="password" autocomplete="current-password" required>
    <button type="submit">SIGN IN</button><div id="signinMsg"></div></form>`;
  document.body.appendChild(box);
  const msg = box.querySelector('#signinMsg'), btn = box.querySelector('button');
  box.querySelector('form').onsubmit = async e => {
    e.preventDefault();
    msg.textContent = ''; btn.disabled = true; btn.textContent = 'SIGNING IN\u2026';
    try { await signInWithEmailAndPassword(auth, box.querySelector('#signinEmail').value.trim(), box.querySelector('#signinPass').value); }
    catch (err) { msg.textContent = MESSAGES[err.code] || 'Sign-in failed: ' + (err.code || err.message); }
    btn.disabled = false; btn.textContent = 'SIGN IN';
  };
  return box;
}

// Covers the page with the sign-in screen whenever nobody is signed in on this phone.
export function requireSignIn(app, title, onSignedOut) {
  auth = getAuth(app);
  const box = build(title);
  onAuthStateChanged(auth, user => {
    box.classList.toggle('on', !user);
    if (!user) { box.querySelector('#signinPass').value = ''; if (onSignedOut) onSignedOut(); }
  });
}

export function signOutButton(btn) {
  btn.onclick = () => { if (confirm('Sign out of this phone? You will need the email and password to get back in.')) signOut(auth); };
}
