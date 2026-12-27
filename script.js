const inputs = document.querySelectorAll("input");
const addButton = document.getElementById("addBtn");
const eyeBtn = document.getElementById("eyeBtn");
const container = document.getElementById("container");
const table = document.getElementById("table");
const noPass = document.getElementById("noPass");

eyeBtn.addEventListener("click", (e) => {
  e.preventDefault();
  const { type } = inputs[2];
  if (type == "password") {
    inputs[2].type = "text";
    eyeBtn.innerHTML = '<i class="fa-solid fa-eye-slash"></i>';
  } else {
    inputs[2].type = "password";
    eyeBtn.innerHTML = '<i class="fa-solid fa-eye"></i>';
  }
});

function encryptPassword(plainPassword) {
  return CryptoJS.AES.encrypt(plainPassword, "Secrete");
}

function decryptPassword(hash) {
  return CryptoJS.AES.decrypt(hash, "Secrete").toString(CryptoJS.enc.Utf8);
}

const entry = {
  site: "",
  username: "",
  password: "",
};

function saveToLocalStorage(passwordList) {
  localStorage.setItem("passwords", JSON.stringify(passwordList));
}

function getSavedPasswords() {
  const data = localStorage.getItem("passwords");
  if (data == null) return [];
  return JSON.parse(data);
}

async function copyToClipboard(list, index) {
  await navigator.clipboard.writeText(decryptPassword(list[index].password));
  alert("Password Copied");
}

function togglePassword(password, list, index, e) {
  const plainPassword = decryptPassword(list[index].password);
  const isHide =
    password[index].firstElementChild.innerHTML ==
    "*".repeat(plainPassword.length);

  if (isHide) {
    password[index].firstElementChild.innerHTML = plainPassword;
    e.target.classList.remove("fa-eye");
    e.target.classList.add("fa-eye-slash");
  } else {
    password[index].firstElementChild.innerHTML = "*".repeat(
      plainPassword.length,
    );
    e.target.classList.add("fa-eye");
    e.target.classList.remove("fa-eye-slash");
  }
}

function renderUI(list) {
  container.innerHTML = "";

  if (list.length == 0) {
    noPass.hidden = false;
    table.classList.add("hide");
    return;
  }
  noPass.hidden = true;
  table.classList.remove("hide");
  list.map((password, index) => {
    const plainPassword = decryptPassword(password.password);
    const tableRow = document.createElement("tr");
    tableRow.innerHTML = `
              <td>${index + 1}</td>
              <td>${password.site}</td>
              <td>${password.username}</td>
              <td class="password">
                  <p>${"*".repeat(plainPassword.length)}</p>
                  <div>
                    <i class="fa-solid fa-eye togglePassBtn"></i>
                  </div>
              </td>
              <td class="copyBtn"><i class="fa-solid fa-copy"></i></td>
              <td class="editBtn"><i class="fa-solid fa-pen-to-square"></i></td>
              <td class="deleteBtn"><i class="fa-solid fa-trash"></i></td>
    `;
    container.appendChild(tableRow);
  });
  const togglePassBtns = document.querySelectorAll(".togglePassBtn");
  const deleteBtns = document.querySelectorAll(".deleteBtn");
  const copyBtns = document.querySelectorAll(".copyBtn");
  const passwords = document.querySelectorAll(".password");
  const editButtons = document.querySelectorAll(".editBtn");

  deleteBtns.forEach((btn, index) => {
    btn.addEventListener("click", (e) => {
      deletePassword(index);
    });
  });

  editButtons.forEach((btn, index) => {
    btn.addEventListener("click", (e) => {
      editPassword(index);
    });
  });

  togglePassBtns.forEach((btn, index) => {
    btn.addEventListener("click", (e) => {
      togglePassword(passwords, list, index, e);
    });
  });

  copyBtns.forEach((btn, index) => {
    btn.addEventListener("click", (e) => {
      copyToClipboard(list, index);
    });
  });
}

function clearForm() {
  inputs.forEach((input) => {
    input.value = "";
  });
  entry.site = "";
  entry.username = "";
  entry.password = "";
}

let passwordList = getSavedPasswords();

addButton.addEventListener("click", (e) => {
  e.preventDefault();
  inputs.forEach((input) => {
    entry[input.name] = input.value;
  });

  if (entry.site == "" || entry.username == "" || entry.password == "") {
    alert("Fill all fields...");
    return;
  }
  entry.password = encryptPassword(entry.password).toString();
  passwordList.push({ ...entry });
  saveToLocalStorage(passwordList);
  renderUI(passwordList);
  clearForm();
});

function deletePassword(deleteIndex) {
  if (!confirm("Confirm want to delete this record?")) return;
  const newList = passwordList.filter((_, i) => i != deleteIndex);
  saveToLocalStorage(newList);
  passwordList = getSavedPasswords();
  renderUI(passwordList);
}

function editPassword(index) {
  inputs.forEach((input) => {
    if (input.name == "password") {
      input.value = decryptPassword(passwordList[index].password);
    } else {
      input.value = passwordList[index][input.name];
    }
  });
  let newList = passwordList.filter((_, i) => i != index);
  passwordList = newList;
  renderUI(passwordList);
}

renderUI(passwordList);
