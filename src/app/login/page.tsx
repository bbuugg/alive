"use client";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Heart, ShieldCheck } from "lucide-react";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

function LoginForm() {
    const [isSocialLoading, setIsSocialLoading] = useState(false);
    const searchParams = useSearchParams();
    const callbackUrl = searchParams.get("callbackUrl") || "/";

    const handleSocialLogin = async () => {
        setIsSocialLoading(true);
        try {
            await signIn("passport", { callbackUrl });
        } catch (error) {
            console.error("Social login error:", error);
            setIsSocialLoading(false);
        }
    };

    return (
        <Button
            variant="outline"
            type="button"
            className="w-full h-10 border hover:bg-purple-50 hover:text-purple-600 hover:border-purple-200 transition-all duration-300"
            onClick={handleSocialLogin}
            disabled={isSocialLoading}
        >
            <ShieldCheck className="mr-2 h-5 w-5 text-purple-500" />
            {isSocialLoading ? "正在登录..." : "点击登录"}
        </Button>
    );
}

export default function LoginPage() {
    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-pink-50 to-purple-50 p-4">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center space-y-4">
                    <div className="flex justify-center">
                        <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-purple-500 rounded-full flex items-center justify-center">
                            <Heart className="w-8 h-8 text-white fill-white" />
                        </div>
                    </div>
                    <div>
                        <CardTitle className="text-3xl">活着么</CardTitle>
                        <CardDescription className="mt-2">
                            每天签到，证明你还活着
                        </CardDescription>
                    </div>
                </CardHeader>
                <CardContent className="space-y-6">
                    <Suspense fallback={<div className="text-center">加载中...</div>}>
                        <LoginForm />
                    </Suspense>
                </CardContent>
            </Card>
        </div>
    );
}
