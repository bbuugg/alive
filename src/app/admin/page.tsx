"use client"

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LogOut, Users, CalendarCheck, RefreshCcw, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';

interface User {
    id: number;
    name: string;
    email?: string;
    emergency_contact_email?: string;
    created_at: string;
    enable_notification: boolean;
    _count?: {
        check_ins: number;
    };
}

interface Checkin {
    id: number;
    created_at: string;
    check_in_date: string;
    user?: {
        name: string;
    };
}

interface UsersResponse {
    users: User[];
    total: number;
    totalPages: number;
}

interface CheckinsResponse {
    checkins: Checkin[];
    total: number;
    totalPages: number;
}

export default function AdminDashboard() {
    const [stats, setStats] = useState({ userCount: 0, checkInCount: 0 });
    const [usersData, setUsersData] = useState<UsersResponse>({ users: [], total: 0, totalPages: 0 });
    const [checkinsData, setCheckinsData] = useState<CheckinsResponse>({ checkins: [], total: 0, totalPages: 0 });

    const [usersPage, setUsersPage] = useState(1);
    const [checkinsPage, setCheckinsPage] = useState(1);
    const pageSize = 10;

    const [isLoading, setIsLoading] = useState(true);
    const [isMounted, setIsMounted] = useState(false);
    const router = useRouter();

    const fetchStats = useCallback(async () => {
        try {
            const response = await fetch('/api/admin/stats');
            const result = await response.json();
            if (response.ok) setStats(result);
        } catch (error) {
            console.error('Fetch stats error:', error);
        }
    }, []);

    const fetchUsers = useCallback(async (page: number): Promise<void> => {
        setIsLoading(true);
        try {
            const response = await fetch(`/api/admin/users?page=${page}&pageSize=${pageSize}`);
            const result = await response.json();
            if (response.ok) {
                setUsersData(result);
            }
        } catch (error) {
            toast.error('获取用户数据失败');
        } finally {
            setIsLoading(false);
        }
    }, []);

    const fetchCheckins = useCallback(async (page: number): Promise<void> => {
        setIsLoading(true);
        try {
            const response = await fetch(`/api/admin/checkins?page=${page}&pageSize=${pageSize}`);
            const result = await response.json();
            if (response.ok) {
                setCheckinsData(result);
            }
        } catch (error) {
            toast.error('获取签到数据失败');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        const checkAdmin = async () => {
            setIsMounted(true);
            try {
                const response = await fetch('/api/admin/check');
                const result = await response.json();

                if (response.ok && result.isAdmin) {
                    fetchStats();
                    fetchUsers(usersPage);
                    fetchCheckins(checkinsPage);
                } else {
                    toast.error('您没有权限访问管理面板');
                    router.push('/login');
                }
            } catch (error) {
                router.push('/login');
            }
        };

        checkAdmin();
    }, [router, fetchStats, fetchUsers, fetchCheckins, usersPage, checkinsPage]);

    const handleDeleteUser = async (userId: number, name: string) => {
        if (!confirm(`确定要删除用户 "${name}" 吗？此操作将永久删除该用户及其所有签到记录。`)) {
            return;
        }

        try {
            const response = await fetch(`/api/admin/users?id=${userId}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                toast.success(`用户 ${name} 已被删除`);
                fetchStats();
                fetchUsers(usersPage);
            } else {
                const err = await response.json();
                toast.error(err.error || '删除失败');
            }
        } catch (error) {
            toast.error('删除过程中发生错误');
        }
    };

    const handleDeleteCheckin = async (checkinId: number) => {
        if (!confirm('确定要删除这条签到记录吗？')) {
            return;
        }

        try {
            const response = await fetch(`/api/admin/checkins?id=${checkinId}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                toast.success('记录已删除');
                fetchStats();
                fetchCheckins(checkinsPage);
            } else {
                const err = await response.json();
                toast.error(err.error || '删除失败');
            }
        } catch (error) {
            toast.error('删除过程中发生错误');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('isAdmin');
        router.push('/admin');
    };

    if (!isMounted) return null;

    const Pagination = ({ current, total, onPageChange }: { current: number, total: number, onPageChange: (p: number) => void }) => (
        <div className="flex items-center justify-end gap-2 mt-4">
            <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(current - 1)}
                disabled={current <= 1}
            >
                <ChevronLeft className="w-4 h-4 mr-1" />
                上一页
            </Button>
            <span className="text-sm text-slate-600">
                第 {current} 页 / 共 {total} 页
            </span>
            <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(current + 1)}
                disabled={current >= total}
            >
                下一页
                <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            {/* Navbar */}
            <nav className="bg-white border-b px-6 py-4 flex justify-between items-center sticky top-0 z-10 shadow-sm">
                <div className="flex items-center gap-2 font-bold text-xl text-slate-900">
                    <div className="bg-indigo-600 p-1.5 rounded-lg shadow-indigo-200 shadow-lg">
                        <RefreshCcw className="w-5 h-5 text-white" />
                    </div>
                    <span>管理中心</span>
                </div>
                <Button variant="ghost" onClick={handleLogout} className="text-slate-600 hover:text-red-600 hover:bg-red-50 transition-colors">
                    <LogOut className="w-4 h-4 mr-2" />
                    退出登录
                </Button>
            </nav>

            <main className="max-w-7xl mx-auto p-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {/* Stats Overview */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="border-none shadow-md overflow-hidden bg-gradient-to-br from-white to-slate-50">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-slate-500">总注册用户</CardTitle>
                            <div className="bg-blue-100 p-2 rounded-full">
                                <Users className="w-4 h-4 text-blue-600" />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-4xl font-extrabold text-slate-900">{stats.userCount}</div>
                        </CardContent>
                    </Card>
                    <Card className="border-none shadow-md overflow-hidden bg-gradient-to-br from-white to-slate-50">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-slate-500">累计签到次数</CardTitle>
                            <div className="bg-green-100 p-2 rounded-full">
                                <CalendarCheck className="w-4 h-4 text-green-600" />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-4xl font-extrabold text-slate-900">{stats.checkInCount}</div>
                        </CardContent>
                    </Card>
                </div>

                {/* Tables */}
                <Tabs defaultValue="users" className="w-full">
                    <TabsList className="bg-slate-100 p-1 rounded-xl mb-6">
                        <TabsTrigger value="users" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm px-6 py-2">用户列表</TabsTrigger>
                        <TabsTrigger value="checkins" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm px-6 py-2">签到记录</TabsTrigger>
                    </TabsList>

                    <TabsContent value="users" className="transition-all">
                        <Card className="border-none shadow-lg">
                            <CardHeader className="border-b bg-white/50">
                                <CardTitle className="text-lg font-bold">所有注册用户</CardTitle>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <div className="rounded-lg border overflow-hidden">
                                    <Table>
                                        <TableHeader className="bg-slate-50">
                                            <TableRow>
                                                <TableHead className="w-[80px]">ID</TableHead>
                                                <TableHead>用户名</TableHead>
                                                <TableHead>通知邮箱</TableHead>
                                                <TableHead>通知状态</TableHead>
                                                <TableHead>紧急邮箱</TableHead>
                                                <TableHead>注册时间</TableHead>
                                                <TableHead>签到数</TableHead>
                                                <TableHead className="text-right">操作</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {isLoading && usersData.users.length === 0 ? (
                                                <TableRow>
                                                    <TableCell colSpan={6} className="text-center py-20 text-slate-400">
                                                        <div className="flex flex-col items-center gap-2">
                                                            <RefreshCcw className="w-8 h-8 animate-spin" />
                                                            加载中...
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ) : usersData.users.length === 0 ? (
                                                <TableRow>
                                                    <TableCell colSpan={6} className="text-center py-20 text-slate-400">
                                                        暂无用户数据
                                                    </TableCell>
                                                </TableRow>
                                            ) : (
                                                usersData.users.map((user: any) => (
                                                    <TableRow key={user.id} className="hover:bg-slate-50 transition-colors">
                                                        <TableCell className="font-mono text-xs text-slate-400">#{user.id}</TableCell>
                                                        <TableCell className="font-bold text-slate-800">{user.name}</TableCell>
                                                        <TableCell className="text-slate-600">{user.email || <span className="text-slate-300 italic">未设置</span>}</TableCell>
                                                        <TableCell className="text-center">
                                                            {user.enable_notification ? (
                                                                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-green-100 text-green-800">
                                                                    ✓
                                                                </span>
                                                            ) : (
                                                                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-red-100 text-red-800">
                                                                    ✗
                                                                </span>
                                                            )}
                                                        </TableCell>
                                                        <TableCell className="text-slate-500 text-sm">{user.emergency_contact_email || <span className="text-slate-300 italic">未设置</span>}</TableCell>
                                                        <TableCell className="text-slate-500 text-sm">{new Date(user.created_at).toLocaleString('zh-CN')}</TableCell>
                                                        <TableCell>
                                                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                                                                {user._count?.check_ins || 0} 次
                                                            </span>
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all"
                                                                onClick={() => handleDeleteUser(user.id, user.name)}
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </Button>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                                <Pagination
                                    current={usersPage}
                                    total={usersData.totalPages}
                                    onPageChange={setUsersPage}
                                />
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="checkins" className="transition-all">
                        <Card className="border-none shadow-lg">
                            <CardHeader className="border-b bg-white/50">
                                <CardTitle className="text-lg font-bold">签到记录流水</CardTitle>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <div className="rounded-lg border overflow-hidden">
                                    <Table>
                                        <TableHeader className="bg-slate-50">
                                            <TableRow>
                                                <TableHead>流水 ID</TableHead>
                                                <TableHead>签到时间</TableHead>
                                                <TableHead>用户名</TableHead>
                                                <TableHead>签到日期</TableHead>
                                                <TableHead className="text-right">操作</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {isLoading && checkinsData.checkins.length === 0 ? (
                                                <TableRow>
                                                    <TableCell colSpan={5} className="text-center py-20 text-slate-400">
                                                        <div className="flex flex-col items-center gap-2">
                                                            <RefreshCcw className="w-8 h-8 animate-spin" />
                                                            加载中...
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ) : checkinsData.checkins.length === 0 ? (
                                                <TableRow>
                                                    <TableCell colSpan={5} className="text-center py-20 text-slate-400">
                                                        暂无签到流水
                                                    </TableCell>
                                                </TableRow>
                                            ) : (
                                                checkinsData.checkins.map((row: any) => (
                                                    <TableRow key={row.id} className="hover:bg-slate-50 transition-colors">
                                                        <TableCell className="font-mono text-xs text-slate-400">#{row.id}</TableCell>
                                                        <TableCell className="text-slate-500 text-sm">{new Date(row.created_at).toLocaleString('zh-CN')}</TableCell>
                                                        <TableCell className="font-bold text-slate-800">{row.user?.name}</TableCell>
                                                        <TableCell>
                                                            <span className="px-3 py-1 bg-green-50 text-green-700 rounded-lg text-xs font-semibold border border-green-100">
                                                                {new Date(row.check_in_date).toLocaleDateString('zh-CN')}
                                                            </span>
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all"
                                                                onClick={() => handleDeleteCheckin(row.id)}
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </Button>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                                <Pagination
                                    current={checkinsPage}
                                    total={checkinsData.totalPages}
                                    onPageChange={setCheckinsPage}
                                />
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </main>
        </div>
    );
}
