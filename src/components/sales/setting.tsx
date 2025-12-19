import { useAuth } from "@/context/AuthContext";
import { getFallbackColor, getInitials } from "@/util/uitl1";


export default function SettingProfileElectron() {
  const { user, setSquadreView, squadreView } = useAuth();

  const initials = getInitials(user?.name ?? "");
  const fallbackColor = getFallbackColor(user?.name ?? "") || "bg-gray-600";


  return (
    <div className="flex flex-col items-center bg-gray-50">
      {/* Infos do usuário */}
      <div className="flex flex-col items-center w-full bg-white py-10 mb-8" >
        <div
          className={`flex items-center justify-center mb-4 rounded-full w-16 h-16 ${fallbackColor}`}
        >
          <p className="text-xl font-bold text-white">{initials}</p>
        </div>
        <p className="text-xl font-bold mb-1">{user?.name}</p>
        <p className="text-base">{user?.email}</p>
        <p className="text-sm text-gray-500">{user?.userId}</p>
      </div>

      {/* Botões de tema */}
      <div className="flex flex-row gap-3 px-6 py-5 w-full max-w-xl">


      </div>

      {/* Botão extra */}
      <div className="w-full px-6 mt-6 max-w-xl">
        <button
          className="w-full py-4 bg-blue-500 rounded-xl text-white font-semibold hover:bg-blue-600 transition-colors"
          onClick={() => setSquadreView(!squadreView)}
        >
          {squadreView ? "Ativar ticker Square" : "Desativar ticker Square"}
        </button>
      </div>
    </div>
  );
}
