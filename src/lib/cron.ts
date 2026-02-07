import cron from 'node-cron';
import { prisma } from './prisma';
import { sendCheckInReminder, sendAliveStatusAlert } from './mailer';

export function initCronJobs() {
    console.log('Initializing cron jobs...');

    // 每天早上 9:00 执行
    // 表达式: 分(0) 时(9) 日(*) 月(*) 周(*)
    cron.schedule('0 10 * * *', async () => {
        console.log('Running daily check-in reminder task at 09:00 AM');

        try {
            const now = new Date();

            // 今天凌晨
            const todayStart = new Date(now);
            todayStart.setHours(0, 0, 0, 0);

            // 3天前凌晨
            const threeDaysAgoStart = new Date(now);
            threeDaysAgoStart.setDate(threeDaysAgoStart.getDate() - 3);
            threeDaysAgoStart.setHours(0, 0, 0, 0);

            // 3天前 23:59:59
            const threeDaysAgoEnd = new Date(now);
            threeDaysAgoEnd.setDate(threeDaysAgoEnd.getDate() - 3);
            threeDaysAgoEnd.setHours(23, 59, 59, 999);

            // 4天前凌晨
            const fourDaysAgoStart = new Date(now);
            fourDaysAgoStart.setDate(fourDaysAgoStart.getDate() - 4);
            fourDaysAgoStart.setHours(0, 0, 0, 0);

            // 1. 72小时未签到 (3天未签到) -> 发送“活着确认”
            // SQL 逻辑: HAVING MAX(check_in_date) = DATE('now', '-3 days')
            const aliveAlertUsers = await prisma.user.findMany({
                where: {
                    AND: [
                        { emergency_contact_email: { not: null } },
                        { emergency_contact_email: { not: '' } }
                    ],
                    check_ins: {
                        some: {
                            check_in_date: {
                                gte: threeDaysAgoStart,
                                lte: threeDaysAgoEnd,
                            }
                        },
                        none: {
                            check_in_date: {
                                gt: threeDaysAgoEnd
                            }
                        }
                    }
                },
                select: {
                    id: true,
                    name: true,
                    emergency_contact_email: true
                }
            });

            console.log(`Found ${aliveAlertUsers.length} users for 72h alive status alert.`);

            for (const user of aliveAlertUsers) {
                if (user.emergency_contact_email) {
                    await sendAliveStatusAlert(user.emergency_contact_email, user.name || 'User');
                }
            }

            // 2. 每日签到提醒
            // 条件：
            // - 今天没签到
            // - 且最近 96 小时（4天）内有活动（签到或注册），超过 96 小时不再打扰
            // - 排除掉今天已经发了“活着确认”的人
            const aliveAlertIds = new Set(aliveAlertUsers.map(u => u.id));

            const reminderUsers = await prisma.user.findMany({
                where: {
                    enable_notification: true,
                    AND: [
                        { email: { not: null } },
                        { email: { not: '' } }
                    ],
                    id: {
                        notIn: Array.from(aliveAlertIds)
                    },
                    check_ins: {
                        none: {
                            check_in_date: {
                                gte: todayStart
                            }
                        }
                    },
                    OR: [
                        {
                            check_ins: {
                                some: {
                                    check_in_date: {
                                        gt: fourDaysAgoStart
                                    }
                                }
                            }
                        },
                        {
                            created_at: {
                                gt: fourDaysAgoStart
                            }
                        }
                    ]
                },
                select: {
                    id: true,
                    name: true,
                    email: true
                }
            });

            console.log(`Found ${reminderUsers.length} users for daily reminder.`);

            for (const user of reminderUsers) {
                if (user.email) {
                    await sendCheckInReminder(user.email, user.name || 'User');
                }
            }

            console.log('Daily reminder task completed.');
        } catch (error) {
            console.error('Error in daily reminder task:', error);
        }
    });

    console.log('Cron job scheduled: Daily reminder & Alive check at 09:00 AM');
}
