import { useEffect, useState, useRef, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, TextInput, Modal, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { userService, authService } from '@/services/api';

let globalToken: string | null = null;

export const setAuthToken = (token: string) => {
    globalToken = token;
};

export const getAuthToken = () => {
    return globalToken;
};

interface User {
    id: string;
    name: string;
    email: string;
    emergency_contact_email: string;
    enable_notification: boolean;
}

interface Session {
    user: User;
}

export default function HomeScreen() {
    const [session, setSession] = useState<Session | null>(null);
    const [lastCheckIn, setLastCheckIn] = useState<string | null>(null);
    const [isCheckedInToday, setIsCheckedInToday] = useState(false);
    const [isPending, setIsPending] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    // Settings state
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [settingsName, setSettingsName] = useState('');
    const [settingsEmail, setSettingsEmail] = useState('');
    const [settingsEmergencyContactEmail, setSettingsEmergencyContactEmail] = useState('');
    const [settingsEnableNotification, setSettingsEnableNotification] = useState(false);
    const [isSavingSettings, setIsSavingSettings] = useState(false);

    const hasNavigatedRef = useRef(false);

    useEffect(() => {
        if (session?.user) {
            setSettingsName(session.user.name || '');
            setSettingsEmail(session.user.email || '');
            setSettingsEmergencyContactEmail(session.user.emergency_contact_email || '');
            setSettingsEnableNotification(!!session.user.enable_notification);
        }
    }, [session]);

    const loadSession = useCallback(async () => {
        try {
            const token = getAuthToken();
            if (!token) {
                hasNavigatedRef.current = true;
                setTimeout(() => {
                    router.replace('/login');
                }, 100);
                return;
            }

            const userData = await authService.getToken();
            setSession({ user: userData.user });

            await fetchStatus();
        } catch (error) {
            console.error('Failed to load session:', error);
            hasNavigatedRef.current = true;
            setTimeout(() => {
                router.replace('/login');
            }, 100);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!hasNavigatedRef.current) {
            loadSession();
        }
    }, [loadSession]);

    const fetchStatus = async () => {
        try {
            const data = await userService.getStatus();
            setIsCheckedInToday(data.isCheckedInToday);
            setLastCheckIn(data.lastCheckIn);
        } catch (error) {
            console.error('Failed to fetch status:', error);
        }
    };

    const handleLogout = () => {
        setAuthToken('');
        setTimeout(() => {
            router.replace('/login');
        }, 100);
    };

    const handleCheckIn = async () => {
        if (isPending) return;
        setIsPending(true);

        try {
            await userService.checkin();

            const statusData = await userService.getStatus();
            setLastCheckIn(statusData.lastCheckIn);
            setIsCheckedInToday(true);
        } catch (error) {
            console.error('Check-in error:', error);
            alert(error instanceof Error ? error.message : '签到失败');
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

            setSession({ user: data.user });
            setIsSettingsOpen(false);
            alert('设置已保存');
        } catch (error) {
            console.error('Save settings error:', error);
            alert(error instanceof Error ? error.message : '保存失败');
        } finally {
            setIsSavingSettings(false);
        }
    };

    const formatDateTime = (isoString: string) => {
        const date = new Date(isoString);
        return date.toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
        });
    };

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <View style={styles.loadingSpinner}>
                    <ActivityIndicator size="large" color="#9333ea" />
                </View>
                <Text style={styles.loadingText}>Alive</Text>
            </View>
        );
    }

    if (!session) {
        return null;
    }

    return (
        <ScrollView style={styles.container}>
            <View style={styles.content}>
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.headerLeft}>
                        <View style={styles.logo}>
                            <Ionicons name="heart" size={24} color="white" />
                        </View>
                        <View>
                            <Text style={styles.title}>活着么</Text>
                            <Text style={styles.welcome}>欢迎，{session.user.name}</Text>
                        </View>
                    </View>
                    <View style={styles.headerButtons}>
                        <TouchableOpacity
                            onPress={() => setIsSettingsOpen(true)}
                            style={styles.headerButton}
                        >
                            <Ionicons name="settings-outline" size={18} color="#666" />
                            <Text style={styles.headerButtonText}>设置</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={handleLogout}
                            style={styles.headerButton}
                        >
                            <Ionicons name="log-out-outline" size={18} color="#666" />
                            <Text style={styles.headerButtonText}>退出</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Check-in Card */}
                <View style={styles.card}>
                    <View style={styles.cardHeader}>
                        <Text style={styles.cardTitle}>每日签到</Text>
                        <Text style={styles.cardDescription}>点击按钮进行签到，证明你还活着</Text>
                    </View>
                    <View style={styles.cardContent}>
                        <View style={styles.checkInContainer}>
                            <TouchableOpacity
                                onPress={handleCheckIn}
                                disabled={isCheckedInToday || isPending}
                                style={[
                                    styles.checkInButton,
                                    isCheckedInToday && styles.checkInButtonChecked
                                ]}
                            >
                                {isPending ? (
                                    <ActivityIndicator size="large" color="white" />
                                ) : isCheckedInToday ? (
                                    <View style={styles.checkInTextContainer}>
                                        <Ionicons name="checkmark-circle" size={40} color="white" />
                                        <Text style={styles.checkInButtonText}>已签到</Text>
                                    </View>
                                ) : (
                                    <View style={styles.checkInTextContainer}>
                                        <Ionicons name="heart" size={40} color="white" />
                                        <Text style={styles.checkInButtonText}>签到</Text>
                                    </View>
                                )}
                            </TouchableOpacity>
                        </View>

                        {lastCheckIn && (
                            <View style={styles.lastCheckIn}>
                                <Text style={styles.lastCheckInLabel}>最近一次签到时间</Text>
                                <Text style={styles.lastCheckInValue}>
                                    {formatDateTime(lastCheckIn)}
                                </Text>
                            </View>
                        )}

                        {!lastCheckIn && (
                            <View style={styles.lastCheckIn}>
                                <Text style={styles.lastCheckInValue}>还没有签到记录</Text>
                            </View>
                        )}
                    </View>
                </View>

                {/* Stats Card */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>签到提示</Text>
                    <View style={styles.tipsContainer}>
                        <Text style={styles.tip}>• 每天可以签到一次</Text>
                        <Text style={styles.tip}>• 签到会记录您的活跃状态</Text>
                        <Text style={styles.tip}>• 保持签到习惯，证明你每天都在</Text>
                    </View>
                </View>

                {/* Admin Link */}
                {session.user.id === '1' && (
                    <View style={styles.adminLink}>
                        <Text style={styles.adminLinkText}>管理后台</Text>
                    </View>
                )}
            </View>

            {/* Settings Modal */}
            <Modal
                visible={isSettingsOpen}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setIsSettingsOpen(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <Text style={styles.modalTitle}>个人设置</Text>
                        <Text style={styles.modalDescription}>配置您的基本信息和联系方式</Text>
                        <View style={styles.formFields}>
                            <View style={styles.field}>
                                <Text style={styles.label}>姓名</Text>
                                <TextInput
                                    style={styles.input}
                                    onChangeText={setSettingsName}
                                    value={settingsName}
                                    placeholder="请输入姓名"
                                />
                            </View>
                            <View style={styles.field}>
                                <Text style={styles.label}>通知邮箱</Text>
                                <TextInput
                                    style={styles.input}
                                    onChangeText={setSettingsEmail}
                                    value={settingsEmail}
                                    placeholder="example@mail.com"
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />
                            </View>
                            <View style={styles.field}>
                                <Text style={styles.label}>紧急联系邮箱</Text>
                                <TextInput
                                    style={styles.input}
                                    onChangeText={setSettingsEmergencyContactEmail}
                                    value={settingsEmergencyContactEmail}
                                    placeholder="example@mail.com"
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />
                            </View>
                            <View style={styles.switchContainer}>
                                <Text style={styles.label}>启用通知</Text>
                                <TouchableOpacity
                                    onPress={() => setSettingsEnableNotification(!settingsEnableNotification)}
                                    style={[
                                        styles.switch,
                                        settingsEnableNotification && styles.switchEnabled
                                    ]}
                                >
                                    <View
                                        style={[
                                            styles.switchKnob,
                                            settingsEnableNotification && styles.switchKnobEnabled
                                        ]}
                                    />
                                </TouchableOpacity>
                            </View>
                            <Text style={styles.switchLabel}>
                                {settingsEnableNotification ? '已开启每日提醒' : '已关闭每日提醒'}
                            </Text>
                        </View>
                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                onPress={handleSaveSettings}
                                disabled={isSavingSettings}
                                style={styles.saveButton}
                            >
                                {isSavingSettings ? (
                                    <ActivityIndicator size="small" color="white" />
                                ) : (
                                    <Text style={styles.saveButtonText}>保存设置</Text>
                                )}
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => setIsSettingsOpen(false)}
                                style={styles.cancelButton}
                            >
                                <Text style={styles.cancelButtonText}>取消</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fdf2f8',
    },
    content: {
        padding: 16,
        paddingTop: 32,
    },
    loadingContainer: {
        flex: 1,
        backgroundColor: '#fdf2f8',
        alignItems: 'center',
        justifyContent: 'center',
    },
    loadingSpinner: {
        backgroundColor: 'white',
        padding: 16,
        borderRadius: 999,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    loadingText: {
        marginTop: 24,
        fontSize: 14,
        fontWeight: '500',
        color: '#a855f7',
        textTransform: 'uppercase',
        letterSpacing: 2,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    logo: {
        width: 48,
        height: 48,
        backgroundColor: '#ec4899',
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    welcome: {
        fontSize: 14,
        color: '#4b5563',
    },
    headerButtons: {
        flexDirection: 'row',
        gap: 8,
    },
    headerButton: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#d1d5db',
        backgroundColor: 'white',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
    },
    headerButtonText: {
        marginLeft: 8,
        fontSize: 14,
    },
    card: {
        backgroundColor: 'white',
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
        padding: 24,
        marginTop: 24,
    },
    cardHeader: {
        marginBottom: 24,
        alignItems: 'center',
    },
    cardTitle: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    cardDescription: {
        color: '#4b5563',
    },
    cardContent: {
        gap: 24,
    },
    checkInContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    checkInButton: {
        width: 128,
        height: 128,
        borderRadius: 64,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#ec4899',
    },
    checkInButtonChecked: {
        backgroundColor: '#22c55e',
    },
    checkInTextContainer: {
        alignItems: 'center',
        gap: 8,
    },
    checkInButtonText: {
        color: 'white',
        fontSize: 18,
    },
    lastCheckIn: {
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: '#e5e7eb',
        gap: 8,
    },
    lastCheckInLabel: {
        fontSize: 14,
        color: '#4b5563',
        textAlign: 'center',
    },
    lastCheckInValue: {
        fontSize: 18,
        fontWeight: '500',
        textAlign: 'center',
    },
    tipsContainer: {
        gap: 8,
    },
    tip: {
        fontSize: 14,
        color: '#4b5563',
    },
    adminLink: {
        paddingTop: 16,
        alignItems: 'center',
    },
    adminLinkText: {
        fontSize: 12,
        color: '#94a3b8',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
    },
    modalContainer: {
        backgroundColor: 'white',
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 5,
        padding: 24,
        width: '100%',
        maxWidth: 384,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    modalDescription: {
        color: '#6b7280',
        marginBottom: 16,
    },
    formFields: {
        gap: 16,
    },
    field: {
        gap: 8,
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
    },
    input: {
        borderWidth: 1,
        borderColor: '#d1d5db',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 8,
        backgroundColor: 'white',
        fontSize: 16,
    },
    switchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    switch: {
        width: 48,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#d1d5db',
        padding: 2,
    },
    switchEnabled: {
        backgroundColor: '#22c55e',
    },
    switchKnob: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: 'white',
    },
    switchKnobEnabled: {
        marginLeft: 'auto',
    },
    switchLabel: {
        fontSize: 12,
        color: '#6b7280',
    },
    modalButtons: {
        marginTop: 24,
        gap: 8,
    },
    saveButton: {
        backgroundColor: '#9333ea',
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    saveButtonText: {
        color: 'white',
        fontWeight: '500',
    },
    cancelButton: {
        borderWidth: 1,
        borderColor: '#d1d5db',
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cancelButtonText: {
        color: '#374151',
    },
});
