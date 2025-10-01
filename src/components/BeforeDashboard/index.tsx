import { Banner } from '@payloadcms/ui/elements/Banner'
import React from 'react'

import './index.scss'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import { Button } from '@payloadcms/ui'

const baseClass = 'before-dashboard'

const BeforeDashboard: React.FC = () => {
  return (
    <div className={baseClass}>
      <Banner className={`${baseClass}__banner`} type="success">
        <h4>Добро пожаловать в административную панель!</h4>
      </Banner>
      <div className={cn(`${baseClass}__links`, 'buttons-site')}>
        <Link href="/" target="_blank" rel="noopener noreferrer" className="custom-button">
          <Button>Перейти на сайт</Button>
        </Link>
        <Link href="/tasks" target="_blank" rel="noopener noreferrer" className="custom-button">
          <Button>Перейти к задачам</Button>
        </Link>
      </div>
    </div>
  )
}

export default BeforeDashboard
