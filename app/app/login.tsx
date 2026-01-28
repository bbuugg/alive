import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { authService, setAuthToken } from '@/services/api';

export default function LoginScreen() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleLogin = async () => {
        if (!name.trim()) {
            alert('请输入姓名');
            return;
        }

        setIsLoading(true);
        try {
            const data = await authService.login(name, email || undefined);
            if (data.token) {
                setAuthToken(data.token);
                setTimeout(() => {
                    router.replace('/');
                }, 100);
            }
        } catch (error) {
            console.error('Login error:', error);
            alert(error instanceof Error ? error.message : '登录失败');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <View style={styles.content}>
                <View style={styles.header}>
                    <View style={styles.logoContainer}>
                        <Ionicons name="heart" size={40} color="white" />
                    </View>
                    <Text style={styles.title}>活着么</Text>
                    <Text style={styles.subtitle}>每日签到，记录你的生活</Text>
                </View>

                <View style={styles.formContainer}>
                    <Text style={styles.formTitle}>登录</Text>

                    <View style={styles.formFields}>
                        <View style={styles.field}>
                            <Text style={styles.label}>姓名 *</Text>
                            <TextInput
                                style={styles.input}
                                value={name}
                                onChangeText={setName}
                                placeholder="请输入您的姓名"
                                placeholderTextColor="#9ca3af"
                            />
                        </View>

                        <View style={styles.field}>
                            <Text style={styles.label}>邮箱 (可选)</Text>
                            <TextInput
                                style={styles.input}
                                value={email}
                                onChangeText={setEmail}
                                placeholder="example@mail.com"
                                keyboardType="email-address"
                                autoCapitalize="none"
                                placeholderTextColor="#9ca3af"
                            />
                        </View>

                        <TouchableOpacity
                            onPress={handleLogin}
                            disabled={isLoading}
                            style={[styles.button, isLoading && styles.buttonDisabled]}
                        >
                            {isLoading ? (
                                <ActivityIndicator size="small" color="white" />
                            ) : (
                                <Text style={styles.buttonText}>进入应用</Text>
                            )}
                        </TouchableOpacity>
                    </View>

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>
                            首次登录会自动创建账户
                        </Text>
                    </View>
                </View>

                <View style={styles.bottomText}>
                    <Text style={styles.bottomTextContent}>
                        保持每日签到，证明你每天都在
                    </Text>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fdf2f8',
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        padding: 24,
    },
    header: {
        alignItems: 'center',
        marginBottom: 32,
    },
    logoContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
        backgroundColor: '#ec4899',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1f2937',
    },
    subtitle: {
        fontSize: 16,
        color: '#4b5563',
        marginTop: 8,
    },
    formContainer: {
        backgroundColor: 'white',
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        padding: 24,
    },
    formTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 24,
        textAlign: 'center',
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
        color: '#374151',
    },
    input: {
        borderWidth: 1,
        borderColor: '#d1d5db',
        borderRadius: 8,
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#f9fafb',
        fontSize: 16,
    },
    button: {
        backgroundColor: '#ec4899',
        paddingVertical: 16,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 24,
    },
    buttonDisabled: {
        opacity: 0.7,
    },
    buttonText: {
        color: 'white',
        fontWeight: '600',
        fontSize: 18,
    },
    footer: {
        marginTop: 24,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: '#e5e7eb',
    },
    footerText: {
        fontSize: 12,
        color: '#6b7280',
        textAlign: 'center',
    },
    bottomText: {
        marginTop: 32,
        alignItems: 'center',
    },
    bottomTextContent: {
        fontSize: 12,
        color: '#9ca3af',
    },
});
