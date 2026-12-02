# Лабораторна робота №6: Хмарна інфраструктура мобільних застосунків: Firebase та Firestore

**Тема:** Хмарна інфраструктура мобільних застосунків: Firebase та Firestore.

**Виконав:** Грицай І.В., група ІПЗ-23-5

## Опис проєкту

Мобільний застосунок на React Native (Expo) з авторизацією користувачів та збереженням персональних даних у хмарі на базі **Firebase Authentication** і **Cloud Firestore**. Навігацію побудовано за допомогою Expo Router із розділенням на публічну `(auth)` та захищену `(app)` групи маршрутів. Застосунок складається з таких екранів:

| Екран | Файл | Опис |
|-------|------|------|
| Вхід | `src/app/(auth)/login.jsx` | Авторизація користувача за email і паролем із переходом на реєстрацію або відновлення пароля |
| Реєстрація | `src/app/(auth)/register.jsx` | Створення нового облікового запису за email і паролем із перевіркою підтвердження пароля |
| Відновлення пароля | `src/app/(auth)/forgot-password.jsx` | Надсилання листа для скидання пароля на вказаний email через Firebase API |
| Профіль користувача | `src/app/(app)/index.jsx` | Перегляд та редагування персональних даних (ім'я, вік, місто) у `users/{uid}`, вихід із системи та видалення акаунта з повторною автентифікацією |

### Реалізовані архітектурні рішення

- **Централізований стан авторизації (`AuthContext`).** `src/context/AuthContext.jsx` підписується на зміни сесії через `onAuthStateChanged` та надає методи `register`, `login`, `logout`, `resetPassword` і `deleteAccount`.
- **Збереження сесії між запусками.** У `src/config/firebase.js` Firebase Authentication ініціалізується через `initializeAuth` із `getReactNativePersistence(AsyncStorage)`, тому після перезапуску застосунку користувач залишається авторизованим.
- **Захищена навігація Expo Router.** Група `src/app/(app)/_layout.jsx` перенаправляє неавторизованих користувачів на `/login` за допомогою `<Redirect href="/login" />`, а `src/app/(auth)/_layout.jsx` автоматично спрямовує авторизованих користувачів на `/`.
- **Робота з Cloud Firestore (`userService.js`).** Персональні дані профілю зберігаються в колекції `users` у документі з ідентифікатором `uid` поточного користувача за допомогою `getDoc`, `setDoc`, `updateDoc` і `deleteDoc`.
- **Дворівневий захист доступу.** У клієнтському сервісі виконується перевірка `auth.currentUser.uid === uid`, а на серверному рівні у Firebase Console налаштовано **Firestore Security Rules**, що дозволяють читання й запис документа `users/{userId}` лише його власнику.
- **Видалення облікового запису.** Кнопка «Видалити акаунт» спочатку показує нативний діалог підтвердження `Alert.alert()`, після чого запитує поточний пароль для повторної автентифікації (`reauthenticateWithCredential`), видаляє документ користувача в `users/{uid}` та сам обліковий запис (`deleteUser`).
- **Безпечні зони.** Відступи від вирізів екрана, статус-бару та системних панелей навігації реалізовано через `react-native-safe-area-context` (`SafeAreaProvider`, `SafeAreaView`, `useSafeAreaInsets`).

### Використані технології

- **Expo** та **Expo Router** (групи маршрутів `(auth)` і `(app)`, `Redirect`, `Stack`, `Link`)
- **Firebase JS SDK**: `firebase/app`, `firebase/auth`, `firebase/firestore`
- **@react-native-async-storage/async-storage** (`getReactNativePersistence`)
- **React Native**: `ScrollView`, `Modal`, `Alert`, `Pressable`, `TextInput`, `ActivityIndicator`, `KeyboardAvoidingView`
- **React Context API**, хуки `useState`, `useEffect`, `useCallback`, `useMemo`
- **@expo/vector-icons**, **react-native-safe-area-context**
- **StyleSheet API** та Flexbox

### Структура проєкту

```text
lab6/
├── assets/
├── screenshots/
├── .env                             # ключі конфігурації Firebase (додано в .gitignore)
├── metro.config.js                  # налаштування Metro для сумісності з Firebase SDK
├── src/
│   ├── config/
│   │   └── firebase.js              # ініціалізація Firebase App, Auth (AsyncStorage), Firestore
│   ├── services/
│   │   └── userService.js           # CRUD-операції для колекції users із перевіркою uid
│   ├── utils/
│   │   └── firebaseErrors.js        # переклад кодів помилок Firebase українською
│   ├── context/
│   │   └── AuthContext.jsx          # глобальний контекст авторизації (onAuthStateChanged)
│   └── app/
│       ├── _layout.jsx              # кореневий Stack, SafeAreaProvider, AuthProvider
│       ├── (auth)/
│       │   ├── _layout.jsx          # перенаправлення авторизованих на "/"
│       │   ├── login.jsx            # екран входу
│       │   ├── register.jsx         # екран реєстрації
│       │   └── forgot-password.jsx  # екран відновлення пароля
│       └── (app)/
│           ├── _layout.jsx          # захищений Stack, редирект на "/login"
│           └── index.jsx            # екран профілю, редагування, вихід, видалення акаунта
├── app.json
├── package.json
└── tsconfig.json
```

## Інструкція із запуску

### Вимоги

- [Node.js](https://nodejs.org/) (LTS) та npm
- Проєкт у [Firebase Console](https://console.firebase.google.com/) з увімкненим **Authentication (Email/Password)** та створеною базою **Cloud Firestore**
- Для фізичного пристрою: застосунок **Expo Go**
- Для емулятора: Android Studio з налаштованим AVD або iOS Simulator

### Налаштування Firestore Security Rules

У Firebase Console у розділі **Firestore Database → Rules** опублікуйте правила:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### Кроки

1. Клонувати репозиторій та перейти в папку проєкту:
   ```bash
   git clone https://github.com/yumetsu123/MobileLabsRN2026
   cd MobileLabsRN2026/lab6
   ```
2. Встановити залежності:
   ```bash
   npm install
   ```
3. Створити файл `.env` у корені `lab6` та додати ключі з `firebaseConfig`:
   ```env
   EXPO_PUBLIC_FIREBASE_API_KEY=...
   EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=...
   EXPO_PUBLIC_FIREBASE_PROJECT_ID=...
   EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=...
   EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
   EXPO_PUBLIC_FIREBASE_APP_ID=...
   ```
4. Запустити сервер розробки з очищенням кешу:
   ```bash
   npx expo start --clear
   ```
   За потреби використати `npx expo start --tunnel` (якщо телефон і комп'ютер перебувають у різних мережах).
5. Відкрити застосунок: відсканувати QR-код в Expo Go або натиснути `a` (Android) / `i` (iOS) у терміналі.

### Як створювався проєкт

```bash
npx create-expo-app@latest lab6
cd lab6
npm run reset-project
npx expo install firebase @react-native-async-storage/async-storage react-native-safe-area-context @expo/vector-icons
```

## Скріншоти

### Екран входу

![Вхід](screenshots/login.jpg)

### Реєстрація

![Реєстрація](screenshots/register.jpg)

### Відновлення пароля

![Відновлення пароля](screenshots/forgot-password.jpg)

### Профіль користувача та збереження у Firestore

![Профіль](screenshots/profile.jpg)

### Підтвердження видалення та повторна автентифікація

![Видалення акаунта](screenshots/delete-account.jpg)

### Дані користувача у Firebase Console (Firestore)

![Firestore](screenshots/firestore-console.jpg)

## Відповіді на контрольні запитання

### 1. Якими методами Firebase Authentication реєструють користувача, виконують вхід, вихід і скидання пароля? Як застосунок дізнається про зміну стану авторизації (`onAuthStateChanged`)?

- **Реєстрація:** `createUserWithEmailAndPassword(auth, email, password)`.
- **Вхід:** `signInWithEmailAndPassword(auth, email, password)`.
- **Вихід:** `signOut(auth)`.
- **Скидання пароля:** `sendPasswordResetEmail(auth, email)` (додатково для критичних дій на кшталт `deleteUser` виконується повторна автентифікація через `reauthenticateWithCredential`).
- **Відстеження стану авторизації:** функція `onAuthStateChanged(auth, callback)` реєструє слухач, який автоматично викликається під час запуску застосунку (після відновлення токена з `AsyncStorage`), а також при кожному вході, виході або видаленні облікового запису, передаючи у колбек об'єкт `User` або `null`.

### 2. Як у Cloud Firestore організовано дані (колекції, документи, поля) і якими методами створюють, читають, оновлюють та видаляють документ (`setDoc`, `getDoc`, `updateDoc`, `deleteDoc`)?

Cloud Firestore — це документо-орієнтована NoSQL база даних, побудована за ієрархією **колекція → документ → поля** (пари ключ–значення; документи також можуть містити вкладені підколекції). Основні методи роботи з документами:

- **`setDoc(docRef, data, options?)`** — створює новий документ із заданим ідентифікатором або повністю перезаписує наявний (із параметром `{ merge: true }` об'єднує поля).
- **`getDoc(docRef)`** — одноразово зчитує документ і повертає `DocumentSnapshot` (перевірка наявності через `snapshot.exists()`, отримання об'єкта полів — `snapshot.data()`).
- **`updateDoc(docRef, data)`** — оновлює лише вказані поля наявного документа (повертає помилку, якщо документа не існує).
- **`deleteDoc(docRef)`** — видаляє документ за посиланням `docRef`.

### 3. Як написати правило Firestore Security Rules, щоб користувач міг читати й змінювати лише свій документ `users/{uid}`? Чому перевірки лише в клієнтському коді недостатньо?

Правило доступу для колекції `users`:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

Воно дозволяє операції читання й запису лише автентифікованому користувачу, чий серверний `request.auth.uid` збігається з ідентифікатором документа `userId`.

Перевірки лише в клієнтському коді недостатньо, оскільки мобільний застосунок виконується на пристрої користувача і не є довіреним середовищем: зловмисник може витягти `firebaseConfig` із бандла та надсилати прямі запити до Firestore з чужим `uid`, повністю оминаючи логіку React Native. Правила Firestore Security Rules виконуються на серверах Google і надійно блокують несанкціонований доступ незалежно від клієнта.

## Висновки

У ході лабораторної роботи було ознайомлено з концепцією BaaS та інтегровано сервіси **Firebase Authentication** і **Cloud Firestore** у мобільний застосунок на React Native (Expo). Реалізовано повний цикл роботи з обліковим записом: реєстрацію, вхід, вихід, відновлення пароля через email, автоматичне збереження сесії в `AsyncStorage` через `getReactNativePersistence` та захищену маршрутизацію Expo Router із групами `(auth)` і `(app)`.

Для збереження персональних даних профілю (ім'я, вік, місто) використано колекцію `users` у Cloud Firestore з ідентифікатором документа `uid` користувача. Реалізовано дворівневий захист доступу — клієнтську перевірку `uid` та серверні **Firestore Security Rules**, а також безпечне видалення акаунта з підтвердженням через `Alert.alert()`, повторною автентифікацією та одночасним видаленням документа користувача з бази даних.