import { Suspense } from 'react';
import { LoginForm } from './LoginForm';

export default function LoginPage() {
  return (
    <>
      <h1 className="text-center">Log in</h1>
      <Suspense>
        <LoginForm />
      </Suspense>
    </>
  );
}
