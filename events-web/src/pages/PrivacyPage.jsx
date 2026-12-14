// Week 9: a short privacy notice (KVKK "aydınlatma metni"): what data, why, how long
export default function PrivacyPage() {
  return (
    <div>
      <h1>Privacy notice</h1>
      <p>
        Club Events is a student project for the MIS 457 course. This notice tells you which
        personal data we keep, why we keep it and for how long (KVKK, Law No. 6698).
      </p>

      <h2>What data we keep</h2>
      <ul>
        <li>Your account: your name, your email and your password as a bcrypt hash. We never save your real password.</li>
        <li>The events you create: your name is shown as the organizer.</li>
        <li>Your event registrations: your name, your email and the number of seats.</li>
        <li>In your browser: after you log in, your login token, your name and your user id are saved in localStorage. The token works for 2 hours. Log out deletes them.</li>
      </ul>

      <h2>Why we keep it</h2>
      <ul>
        <li>Name, email and password: so you can log in and we can contact you about your events.</li>
        <li>Organizer name: so other students know who organizes an event.</li>
      </ul>
      <p>We do not ask for your phone number, birth date, address or any sensitive data, because we do not need them.</p>

      <h2>How long we keep it</h2>
      <p>
        We keep your data while your account exists. At the end of the Fall 2026 semester
        (by 31 January 2027) we delete all accounts and data. If you ask, we delete your data earlier.
      </p>

      <h2>Who can see it</h2>
      <p>
        Other users only see your name. Emails are not shown in the app or by the API. We do not
        share or sell your data. Passwords are hashed, and only the organizer can change or delete an event.
      </p>

      <h2>Your rights</h2>
      <p>
        You can ask which data we keep about you, ask us to correct it or ask us to delete it.
        Please write to our team (Hamza Talha Koşak, Enes Kaan Duran, Bedirhan Bayır) on the MIS 457 course page.
      </p>
    </div>
  );
}
