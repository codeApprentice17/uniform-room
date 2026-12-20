# Handing the app to someone else

Do these in order. Nothing here moves or deletes any data.

1. **Owner role.** In the app, under **Staff**, invite the next person, then choose **Make owner** beside their name.
2. **Firebase project** (sign-in, database, website). In the [Firebase console](https://console.firebase.google.com/), open the `uniform-room` project, then Project settings, **Users and permissions**, **Add member**, and give their Google account the **Owner** role. After they accept, they remove your account.
3. **Code and deployment** (GitHub). In the repository's Settings, choose **Transfer ownership**. Afterwards, check under Settings, Secrets and variables, Actions, that `FIREBASE_SERVICE_ACCOUNT` is still there, and that the ruleset protecting `main` and `develop` is too.
4. **Check.** The new owner makes a small change through a pull request and sees it deploy.

The project is on Firebase's free Spark plan, so there is no billing to move.
