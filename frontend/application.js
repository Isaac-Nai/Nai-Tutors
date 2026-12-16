const submitBtn = document.querySelector(".form-grid")
submitBtn.addEventListener("submit", request)

async function request(event) {
    event.preventDefault();

    const formData = {
        fname: document.querySelector("#fname").value,
        lname: document.querySelector("#lname").value,
        email: document.querySelector("#email").value,
        /*password: document.querySelector("#password").value,*/
        dob: document.querySelector("#dob").value,
    }

    const res = await fetch("http://localhost:5000/api/application", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
    }); 

    console.log(res.body)
}


