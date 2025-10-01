'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import Link from 'next/link'

export default function HomePage() {
    return (
        <div className="min-h-screen rounded-3xl bg-gradient-to-b from-ring to-status-inprogress-bg flex flex-col items-center justify-center p-4">
            <div className="max-w-4xl mx-auto text-center space-y-8">
                {/* Заголовок и описание */}
                <div className="space-y-4">
                    <h1 className="text-4xl md:text-5xl font-bold text-chart-3">
                        Система управления задачами NewBP
                    </h1>
                    <p className="text-lg md:text-xl text-primary">
                        Эффективное планирование и отслеживание задач для вашей компании. Войдите в панель управления, чтобы начать работу или перейдите в раздел задач для просмотра текущих задач.
                    </p>
                </div>

                {/* Кнопки действий */}
                <div className="flex justify-center gap-4">
                    <Button asChild size="lg" className="bg-blue-600 hover:bg-blue-700">
                        <Link href="/admin/login?redirect=/tasks">
                            Войти
                            <ArrowRight className="ml-2 h-5 w-5" />
                        </Link>
                    </Button>
                    <Button asChild size="lg" variant="outline">
                        <Link href="/tasks">Посмотреть задачи</Link>
                    </Button>
                </div>

                {/* Информация о технологиях */}
                <Card className="mt-8">
                    <CardHeader>
                        <CardTitle className="text-2xl font-semibold text-primary">
                            Технологии NewBP
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground mb-4">
                            NewBP построен с использованием современных технологий для обеспечения скорости, надёжности и удобства.
                        </p>
                        <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {[
                                { name: 'Next.js', description: 'Мощный фреймворк для серверного и клиентского рендеринга.' },
                                { name: 'TailwindCSS', description: 'Утилитарный CSS для быстрого создания интерфейсов.' },
                                { name: 'PayloadCMS', description: 'Гибкая CMS для управления задачами и контентом.' },
                                { name: 'PostgreSQL', description: 'Надёжная база данных для хранения ваших данных.' },
                            ].map((tech) => (
                                <li key={tech.name} className="flex items-start gap-2">
                                    <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
                                    <div>
                                        <span className="font-medium">{tech.name}</span>: {tech.description}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}