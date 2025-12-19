import { createFileRoute } from '@tanstack/react-router'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Overview from '@/components/sales/overview';
import MySalesList from '@/components/sales/sales';
import StockElectron from '@/components/sales/stock';
import SettingProfileElectron from '@/components/sales/setting';
import { Button } from '@/components/ui/button';
import {
    Home,
    Settings,
    ShoppingBasket,
    Package,
    LogOut,
} from 'lucide-react';
import Header from '@/components/gui/header';
import { useEffect } from 'react';
import { requireAuth } from '@/lib/authMiddleware';

export const Route = createFileRoute('/_panel/sala')({
    component: RouteComponent,
    beforeLoad: async () => {
        await requireAuth();
    },
})

function RouteComponent() {

    useEffect(() => {
        if (window.electronAPI)
            window.electronAPI.resizeWindow("maximize");
    }, [])


    return (
        <div className="min-h-screen">
            {/* Enhanced Header */}
            <Header />
            {/* Main Content with improved layout */}
            <Tabs defaultValue="overview" className="w-full flex flex-row h-[calc(100vh-60px)] gap-0">
                {/* Enhanced Sidebar */}
                <TabsList className='w-[80px] bg-background rounded-none border-r justify-between items-center flex-col h-full'>
                    <div className='w-full flex flex-col p-2 gap-2'>
                        <TabsTrigger
                            className='flex rounded-lg flex-col py-3 px-2 gap-1 shadow-none data-[state=active]:bg-amber-400 data-[state=active]:text-amber-900 hover:bg-gray-100 transition-colors group'
                            value="overview"
                        >
                            <Home size={20} />
                            <span className='text-xs font-medium'>Início</span>
                        </TabsTrigger>

                        <TabsTrigger
                            className='flex rounded-lg flex-col py-3 px-2 gap-1 shadow-none data-[state=active]:bg-amber-400 data-[state=active]:text-amber-900 hover:bg-gray-100 transition-colors group'
                            value="sales"
                        >
                            <ShoppingBasket size={20} />
                            <span className='text-xs font-medium'>Vendas</span>
                        </TabsTrigger>

                        <TabsTrigger
                            className='flex rounded-lg flex-col py-3 px-2 gap-1 shadow-none data-[state=active]:bg-amber-400 data-[state=active]:text-amber-900 hover:bg-gray-100 transition-colors group'
                            value="stock"
                        >
                            <Package size={20} />
                            <span className='text-xs font-medium'>Stock</span>
                        </TabsTrigger>

                        <TabsTrigger
                            className='flex rounded-lg flex-col py-3 px-2 gap-1 shadow-none data-[state=active]:bg-amber-400 data-[state=active]:text-amber-900 hover:bg-gray-100 transition-colors group'
                            value="setting"
                        >
                            <Settings size={20} />
                            <span className='text-xs font-medium'>Config</span>
                        </TabsTrigger>
                    </div>

                    {/* Logout Button */}
                    <div className='p-2'>
                        <Button
                            variant="ghost"
                            size="icon"
                            className='hover:bg-red-100 hover:text-red-600 transition-colors'
                            title="Sair do sistema"
                        >
                            <LogOut size={18} />
                        </Button>
                    </div>
                </TabsList>

                {/* Content Area with better styling */}
                <div className='max-h-[calc(100vh-60px)] flex-1 bg-white'>
                    <TabsContent value="overview" className='h-[clac(100vh-60px)]'>
                        <Overview />
                    </TabsContent>
                    <TabsContent value="sales" className='h-[clac(100vh-60px)]'>
                        <MySalesList />
                    </TabsContent>
                    <TabsContent value="stock" className='h-[clac(100vh-60px)]'>
                        <StockElectron />
                    </TabsContent>
                    <TabsContent value="setting" className='h-[clac(100vh-60px)]'>
                        <SettingProfileElectron />
                    </TabsContent>
                </div>
            </Tabs>
        </div>
    )
}