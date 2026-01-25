"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Toaster } from "@/components/ui/sonner";
import { Switch } from "@/components/ui/switch";
import { userService } from "@/services/api";
import { CheckCircle2, Heart, Loader2, LogOut, Settings } from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function Home() {
  const { data: session, update, status } = useSession();
  const user = session?.user;
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);

  const [lastCheckIn, setLastCheckIn] = useState<string | null>(null);
  const [isCheckedInToday, setIsCheckedInToday] = useState(false);
  const [isPending, setIsPending] = useState(false);

  // Settings state
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsName, setSettingsName] = useState(session?.user?.name || "");
  const [settingsEmail, setSettingsEmail] = useState(session?.user?.email || "");
  const [settingsEmergencyContactEmail, setSettingsEmergencyContactEmail] = useState(session?.user?.emergency_contact_email || "");
  const [settingsEnableNotification, setSettingsEnableNotification] = useState(
    !!session?.user?.enable_notification,
  );
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (session?.user) {
      setSettingsName(session.user.name || "");
      setSettingsEmail(session.user.email || "");
      setSettingsEmergencyContactEmail(session.user.emergency_contact_email || "");
      setSettingsEnableNotification(!!session.user.enable_notification);
    }
  }, [session]);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const data = await userService.getStatus();
        setIsCheckedInToday(data.isCheckedInToday);
        setLastCheckIn(data.lastCheckIn);
      } catch (error) {
        console.error("Failed to fetch status:", error);
      }
    };

    if (user?.id) {
      fetchStatus();
    }
  }, [user?.id]);

  if (!isMounted) {
    return null;
  }

  // 由于 existence of middleware, status "unauthenticated" should theoretically not be reached 
  // except for a brief moment before redirect.
  if (status === "loading") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-pink-50 to-purple-50">
        <div className="relative flex items-center justify-center">
          <div className="absolute w-16 h-16 bg-purple-200 rounded-full animate-ping opacity-25"></div>
          <div className="relative bg-white p-4 rounded-full shadow-lg">
            <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
          </div>
        </div>
        <p className="mt-6 text-sm font-medium text-purple-500 animate-pulse tracking-widest uppercase">
          Alive
        </p>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  const handleLogout = async () => {
    // 清除本地存储（兼容以前的逻辑）
    localStorage.removeItem("currentUser");
    localStorage.removeItem("authToken");
    await signOut({ callbackUrl: "/login" });
  };

  const handleUpdateUser = (updatedUser: any) => {
    // 强制刷新页面以获取最新数据
    router.refresh();
  };

  const handleCheckIn = async () => {
    if (isPending) return;
    setIsPending(true);

    try {
      await userService.checkin();

      // 签到成功后，从 API 获取最新状态
      const statusData = await userService.getStatus();

      setLastCheckIn(statusData.lastCheckIn);
      setIsCheckedInToday(true);
      toast.success("签到成功！", {
        description: "你今天还活着 💪",
      });
    } catch (error: any) {
      console.error("Check-in error:", error);
      toast.error(error.response?.data?.error || "签到失败");
    } finally {
      setIsPending(false);
    }
  };

  const handleSaveSettings = async () => {
    setIsSavingSettings(true);
    try {
      const data = await userService.updateSettings({
        name: settingsName,
        email: settingsEmail,
        enable_notification: settingsEnableNotification ? 1 : 0,
        emergency_contact_email: settingsEmergencyContactEmail,
      });

      // 更新本地 NextAuth session
      await update({
        name: settingsName,
        email: settingsEmail,
        enable_notification: settingsEnableNotification,
        emergency_contact_email: settingsEmergencyContactEmail,
      });

      handleUpdateUser(data.user);
      setIsSettingsOpen(false);
      toast.success("设置已保存");
    } catch (error: any) {
      console.error("Save settings error:", error);
      toast.error(error.response?.data?.error || "保存失败");
    } finally {
      setIsSavingSettings(false);
    }
  };

  const formatDateTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleString("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-pink-50 to-purple-50 p-4">
      <div className="max-w-2xl mx-auto pt-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-purple-500 rounded-full flex items-center justify-center">
              <Heart className="w-6 h-6 text-white fill-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">活着么</h1>
              <p className="text-sm text-gray-600">欢迎，{user?.name}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Settings className="w-4 h-4 mr-2" />
                  设置
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>个人设置</DialogTitle>
                  <DialogDescription>
                    配置您的基本信息和联系方式
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-left">
                      姓名
                    </Label>
                    <Input
                      autoComplete="off"
                      id="name"
                      value={settingsName}
                      onChange={(e) => setSettingsName(e.target.value)}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="email" className="text-left">
                      通知邮箱
                    </Label>
                    <Input
                      autoComplete="off"
                      id="email"
                      type="email"
                      placeholder="example@mail.com"
                      value={settingsEmail}
                      onChange={(e) => setSettingsEmail(e.target.value)}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="emergency_contact_email" className="text-left">
                      紧急联系邮箱
                    </Label>
                    <Input
                      autoComplete="off"
                      id="emergency_contact_email"
                      type="email"
                      placeholder="example@mail.com"
                      value={settingsEmergencyContactEmail}
                      onChange={(e) => setSettingsEmergencyContactEmail(e.target.value)}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="notifications" className="text-left">
                      启用通知
                    </Label>
                    <div className="col-span-3 flex items-center gap-2">
                      <Switch
                        id="notifications"
                        checked={settingsEnableNotification}
                        onCheckedChange={setSettingsEnableNotification}
                      />
                      <span className="text-xs text-gray-500">
                        {settingsEnableNotification
                          ? "已开启每日提醒"
                          : "已关闭每日提醒"}
                      </span>
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    onClick={handleSaveSettings}
                    disabled={isSavingSettings}
                  >
                    {isSavingSettings ? "保存中..." : "保存设置"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              退出
            </Button>
          </div>
        </div>

        {/* Check-in Card */}
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">每日签到</CardTitle>
            <CardDescription>点击按钮进行签到，证明你还活着</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex justify-center">
              <Button
                size="lg"
                onClick={handleCheckIn}
                disabled={isCheckedInToday}
                className="h-32 w-32 rounded-full text-xl transition-all hover:scale-105 active:scale-95"
              >
                {isCheckedInToday ? (
                  <div className="flex flex-col items-center gap-2">
                    <CheckCircle2 className="w-10 h-10" />
                    <span>已签到</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <Heart className="w-10 h-10" />
                    <span>签到</span>
                  </div>
                )}
              </Button>
            </div>

            {lastCheckIn && (
              <div className="text-center space-y-2 pt-4 border-t">
                <p className="text-sm text-gray-600">最近一次签到时间</p>
                <p className="text-lg font-medium">
                  {formatDateTime(lastCheckIn)}
                </p>
              </div>
            )}

            {!lastCheckIn && (
              <div className="text-center text-gray-500 pt-4 border-t">
                <p>还没有签到记录</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Stats Card */}
        <Card>
          <CardHeader>
            <CardTitle>签到提示</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>• 每天可以签到一次</li>
              <li>• 签到会记录您的活跃状态</li>
              <li>• 保持签到习惯，证明你每天都在</li>
            </ul>
          </CardContent>
        </Card>

        {/* Admin Link */}
        {session?.user?.id == '1' && <div className="text-center pt-4">
          <a
            href="/admin"
            className="text-xs text-slate-400 hover:text-slate-600 transition-colors"
          >
            管理后台
          </a>
        </div>}
      </div>
      <Toaster />
    </div>
  );
}
