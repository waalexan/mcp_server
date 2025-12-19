import { useAuth } from '@/context/AuthContext';
import { useAuthUser } from '@/hooks/useAuthUser';
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react';
import Cookies from "js-cookie";
import { toast } from 'sonner';

export const Route = createFileRoute('/auth/login')({
  component: LoginComponent,
})

function LoginComponent() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const { setUser } = useAuth();


  const { mutate, isPending, error } = useAuthUser();

  function handleSubmit(e: any) {
    e.preventDefault();
    mutate({ code }, {
      onSuccess: async (result) => {
        if (result.authTokenUser.userId == null) {
          toast.info("Usuario nao encontrado");
        } else {
          toast.success("Login feito com sucesso");
          Cookies.set("user", JSON.stringify(result.authTokenUser), {
            expires: 7,
            secure: true,
            sameSite: "strict",
          });
          await setUser(result.authTokenUser);
          navigate({ to: "/" });
        }
      },
      onError: (error) => {
        toast.error("error.name", {
          description: error.stack
        })
      }
    })
  }

  return (
    <div className="flex justify-center items-center h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 bg-white rounded-lg shadow-md flex flex-col items-center">
        <h1 className="text-3xl font-bold mb-8 text-gray-800">Mata Sede</h1>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            disabled={isPending}
            className="w-full p-4 mb-4 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <button type="submit" disabled={isPending}>
            {isPending ? "criando..." : "criar usuário"}
          </button>

          {error && <p>Erro: {(error as Error).message}</p>}
        </form>
      </div>
    </div>
  );
}