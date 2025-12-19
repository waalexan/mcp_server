import { useEffect } from 'react';
import { RouterProvider, useRouter } from '@tanstack/react-router';
import { useAuth } from '@/context/AuthContext';

export default function Routes() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.navigate({ to: '/auth/login' });
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <div className="flex-1 justify-center items-center">
        <span>carregando...</span>
      </div>
    );
  }

  if (!user) return null;

  return <RouterProvider router={router} />;
}
