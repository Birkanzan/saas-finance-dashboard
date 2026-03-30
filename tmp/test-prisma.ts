
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('User properties:', Object.keys(prisma.user))
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect())
