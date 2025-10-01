import React from 'react'
import Link from 'next/link'
import { IoMdLogIn } from 'react-icons/io'
import { Button } from './ui/button'
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from './ui/tooltip'
import UserDropdown from './UserDropdown'

type AuthToggleProps = {
  user: {
    name: string
    role: string
  } | null
}

const AuthToggle: React.FC<AuthToggleProps> = ({ user }) => {
  if (user) {
    return <UserDropdown name={user.name} role={user.role} />
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Link href="/admin/login?redirect=/" passHref>
            <Button
              variant="outline"
              size="icon"
              className="text-muted-foreground hover:text-primary"
            >
              <IoMdLogIn className="h-6 w-6" />
              <span className="sr-only">Войти</span>
            </Button>
          </Link>
        </TooltipTrigger>
        <TooltipContent>
          <p>Войти</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

export default AuthToggle
