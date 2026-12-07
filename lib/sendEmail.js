const sendEmail = async(email) => {

    await new Promise((resolve) => {
        setTimeout(resolve , 5000)
    })
}

export default sendEmail