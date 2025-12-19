import { useAuth } from "@/context/AuthContext";
import { useEffect, useState } from "react";
import { Button } from "../ui/button";
import { Calendar, Fullscreen, Search, User } from "lucide-react";
import NewSalebButton from "../dialogs/newSale";

export default function Header() {
    const [currentTime, setCurrentTime] = useState(new Date());
    const [screen, setScreen] = useState(false);
    const { user } = useAuth();

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        if (window.electronAPI) {
            // dentro do Electron
            screen
                ? window.electronAPI.resizeWindow("full")
                : window.electronAPI.resizeWindow("maximize");
        } else {
            // dentro do navegador
            if (screen) {
                document.documentElement.requestFullscreen?.(); // entra em tela cheia
            } else {
                document.exitFullscreen?.(); // sai da tela cheia
            }
        }
    }, [screen]);


    return (
        <header className='h-[60px] bg-background border-b'>
            <div className='flex items-center justify-between h-full px-4'>
                <div className='flex items-center gap-3'>
                    <img src="/32x32.png" />
                    <div>
                        <h1 className=' font-bold text-lg'>{user?.org.name}</h1>
                        <p className=' text-xs'>Hellena-{user?.org.category}</p>
                    </div>
                </div>

                <div className='flex items-center gap-4'>
                    <div className=' text-sm hidden md:block'>
                        <p>{currentTime.toLocaleDateString('pt-AO')}</p>
                        <p>{currentTime.toLocaleTimeString('pt-AO')}</p>
                    </div>

                    <div className='flex items-center gap-2'>
                        <NewSalebButton />
                        <Button
                            variant="outline"
                            size="icon"
                        >
                            <Calendar />
                        </Button>
                        <Button
                            variant="outline"
                            size="icon"
                        >
                            <Search />
                        </Button>
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() => setScreen(!screen)}
                        >
                            <Fullscreen />
                        </Button>

                        <div className='flex items-center gap-2 '>
                            <User size={16} />
                            <span className='text-sm hidden sm:block'>{user?.name}</span>
                        </div>
                    </div>
                </div>
            </div>
        </header>

    )
}