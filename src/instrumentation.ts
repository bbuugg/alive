export async function register() {
    // 确保只在服务端执行
    if (process.env.NEXT_RUNTIME === 'nodejs') {
        const { initCronJobs } = await import('./lib/cron');
        initCronJobs();
    }
}
