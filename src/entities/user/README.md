# User Entity

## Zustand Store для управления состоянием пользователя

### Использование

#### 1. Базовый хук для получения пользователя
```tsx
import { useGetUser } from "@/entities/user/hooks";

const MyComponent = () => {
  const { user, isLoading, error } = useGetUser();

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!user) return <div>No user</div>;

  return <div>Hello, {user.firstName}!</div>;
};
```

#### 2. Прямое использование store
```tsx
import { useUserStore } from "@/entities/user/store";

const MyComponent = () => {
  const { user, isLoading, error, fetchUser, clearUser } = useUserStore();

  const handleRefresh = () => {
    fetchUser();
  };

  const handleLogout = () => {
    clearUser();
  };

  return (
    <div>
      {isLoading && <div>Loading...</div>}
      {error && <div>Error: {error}</div>}
      {user && <div>User: {user.firstName}</div>}
      <button onClick={handleRefresh}>Refresh</button>
      <button onClick={handleLogout}>Logout</button>
    </div>
  );
};
```

### API Store

#### State
- `user: UserI | null` - данные пользователя
- `isLoading: boolean` - состояние загрузки
- `error: string | null` - ошибка

#### Actions
- `setUser(user: UserI | null)` - установить пользователя
- `setLoading(isLoading: boolean)` - установить состояние загрузки
- `setError(error: string | null)` - установить ошибку
- `fetchUser()` - загрузить пользователя
- `clearUser()` - очистить данные пользователя

