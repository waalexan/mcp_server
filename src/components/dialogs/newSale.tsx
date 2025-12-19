import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Plus } from "lucide-react";
import { Button } from "../ui/button";
import { useAuth } from "@/context/AuthContext";
import { useSales } from "@/context/SalesContext";
import { useState } from "react";
import { useRouter } from "@tanstack/react-router";

export default function NewSalebButton() {
    const { user, sala } = useAuth();
    const { createSale, setSaleID } = useSales();
    const [client, setClient] = useState("");
    const router = useRouter();

    const handlerCreateSale = async () => {
        if (!user?.userId) {
            alert("Vendedor não encontrado. Não conseguimos identificar o vendedor no sistema.");
            return;
        }

        const saleId = await createSale(
            user.userId,
            client || "Cliente não identificado",
            sala?.id
        );

        await setSaleID(saleId);

        await router.navigate({
            to: "/cart",
            search: {
                id: saleId,
                client: client || "Não informado",
                data: new Date().toDateString(),
            }
        })
    };

    return (
        <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button
                    className="bg-blue-600 flex items-center gap-2 px-6 py-3 zz text-white font-semibold shadow-md"
                >
                    <Plus size={20} color="white" /> Nova Venda
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Digite o nome ou ID do cliente</AlertDialogTitle>
                    <AlertDialogDescription>
                        (Opcional) Você pode deixar em branco para continuar como Anônimo
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <div>
                    <input
                        type="text"
                        placeholder="Ex: João Silva ou 123"
                        value={client}
                        onChange={(e) => setClient(e.target.value)}
                        className="w-full p-3 mb-3 rounded-xl border border-gray-400 text-base"
                    />
                </div>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={async () => await handlerCreateSale()}>Continue</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}