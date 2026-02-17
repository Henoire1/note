// export default defineEventHandler(async (event) => {
//  const body = await readBody(event);
//  await prisma.user.create({
//   data: {
//    email: body.email,
//    password: body.password
//   },
//  })
// return { message: 'User created successfully' };
// })

export default defineEventHandler(async (event) => {
  const { email, password } = await readBody(event);

  await create({
    data: {
      email: email.value,
      password: password.value
    }
  });

  return { message: 'User created successfully' };
})