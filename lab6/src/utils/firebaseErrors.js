export function getFirebaseErrorMessage(error) {
  const code = error?.code ?? "";
  switch (code) {
    case "auth/invalid-email":
      return "Некоректний формат email.";
    case "auth/email-already-in-use":
      return "Користувач із таким email уже зареєстрований.";
    case "auth/weak-password":
      return "Пароль має містити щонайменше 6 символів.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Невірний email або пароль.";
    case "auth/too-many-requests":
      return "Забагато спроб. Спробуйте пізніше.";
    case "auth/requires-recent-login":
      return "Потрібна повторна автентифікація.";
    case "auth/network-request-failed":
      return "Помилка мережі. Перевірте підключення до інтернету.";
    case "permission-denied":
      return "Недостатньо прав доступу (Firestore Security Rules).";
    default:
      return error?.message || "Сталася непередбачена помилка.";
  }
}