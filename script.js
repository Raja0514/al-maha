class Employee {
  constructor(id, name, position, salary, allowance, joinDate) {
    this.id = id;
    this.name = name;
    this.position = position;
    this.salary = Number(salary);
    this.allowance = Number(allowance);
    this.joinDate = joinDate;
  }
}

class EmployeeManager {
  constructor() {
    this.employees = JSON.parse(localStorage.getItem("employees")) || [];
    this.filteredEmployees = [...this.employees];
    this.currentPage = 1;
    this.itemsPerPage = 5;

    // Elements
    this.form = document.getElementById("employeeForm");
    this.tableBody = document.getElementById("employeeTable");
    this.submitBtn = document.getElementById("submitBtn");
    this.searchInput = document.getElementById("searchInput");
    this.sortSelect = document.getElementById("sortSelect");
    this.pagination = document.getElementById("pagination");
    this.exportPDF = document.getElementById("exportPDF");
    this.exportExcel = document.getElementById("exportExcel");
    this.modal = document.getElementById("viewModal");
    this.modalContent = document.getElementById("modalContent");
    this.closeModalBtn = document.getElementById("closeModal");

    // Events
    this.form.addEventListener("submit", (e) => this.handleSubmit(e));
    this.searchInput.addEventListener("input", () => this.searchEmployees());
    this.sortSelect.addEventListener("change", () => this.sortEmployees());
    this.exportPDF.addEventListener("click", () => this.downloadPDF());
    this.exportExcel.addEventListener("click", () => this.downloadExcel());
    this.closeModalBtn.addEventListener("click", () => this.hideModal());
    this.modal.addEventListener("click", (e) => {
      if (e.target === this.modal) this.hideModal();
    });

    this.render();
  }

  handleSubmit(e) {
    e.preventDefault();

    const id = document.getElementById("employeeId").value;
    const name = document.getElementById("name").value.trim();
    const position = document.getElementById("position").value.trim();
    const salary = document.getElementById("salary").value.trim();
    const allowance = document.getElementById("allowance").value.trim();
    const joinDate = document.getElementById("joinDate").value;

    if (!name || !position || !salary || !allowance || !joinDate) {
      alert("Please fill all fields");
      return;
    }

    if (id) {
      this.updateEmployee(id, { name, position, salary, allowance, joinDate });
    } else {
      const newEmployee = new Employee(Date.now(), name, position, salary, allowance, joinDate);
      this.employees.push(newEmployee);
    }

    this.save();
    this.filteredEmployees = [...this.employees];
    this.form.reset();
    document.getElementById("employeeId").value = "";
    this.submitBtn.textContent = "Add Employee";
    this.render();
  }

  render() {
    this.tableBody.innerHTML = "";

    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    const paginatedEmployees = this.filteredEmployees.slice(start, end);

    paginatedEmployees.forEach((emp, index) => {
      const row = document.createElement("tr");
      row.classList.add("hover:bg-gray-700");
      row.innerHTML = `
        <td class="border border-gray-700 px-4 py-2">${start + index + 1}</td>
        <td class="border border-gray-700 px-4 py-2">${emp.name}</td>
        <td class="border border-gray-700 px-4 py-2">${emp.position}</td>
        <td class="border border-gray-700 px-4 py-2">${emp.salary}</td>
        <td class="border border-gray-700 px-4 py-2">${emp.allowance}</td>
        <td class="border border-gray-700 px-4 py-2">${emp.joinDate}</td>
        <td class="border border-gray-700 px-4 py-2 space-x-2">
          <button class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded" onclick="app.viewEmployee(${emp.id})">View</button>
          <button class="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded" onclick="app.editEmployee(${emp.id})">Edit</button>
          <button class="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded" onclick="app.deleteEmployee(${emp.id})">Delete</button>
        </td>`;
      this.tableBody.appendChild(row);
    });

    this.renderPagination();
    this.save();
  }

  renderPagination() {
    const totalPages = Math.ceil(this.filteredEmployees.length / this.itemsPerPage);
    this.pagination.innerHTML = "";

    for (let i = 1; i <= totalPages; i++) {
      const btn = document.createElement("button");
      btn.textContent = i;
      btn.className = `px-3 py-1 rounded-md ${this.currentPage === i ? "bg-blue-600 text-white" : "bg-gray-700 text-gray-300 hover:bg-blue-700"}`;
      btn.addEventListener("click", () => {
        this.currentPage = i;
        this.render();
      });
      this.pagination.appendChild(btn);
    }
  }

  viewEmployee(id) {
    const emp = this.employees.find((e) => e.id === id);
    if (!emp) return;

    this.modalContent.innerHTML = `
      <p><strong>Name:</strong> ${emp.name}</p>
      <p><strong>Position:</strong> ${emp.position}</p>
      <p><strong>Basic Pay:</strong> ${emp.salary}</p>
      <p><strong>Allowance:</strong> ${emp.allowance}</p>
      <p><strong>Join Date:</strong> ${emp.joinDate}</p>
      <p><strong>Total Salary:</strong> ${emp.salary + emp.allowance}</p>
    `;
    this.modal.classList.remove("hidden");
  }

  hideModal() {
    this.modal.classList.add("hidden");
  }

  editEmployee(id) {
    const emp = this.employees.find((e) => e.id === id);
    if (!emp) return;

    document.getElementById("employeeId").value = emp.id;
    document.getElementById("name").value = emp.name;
    document.getElementById("position").value = emp.position;
    document.getElementById("salary").value = emp.salary;
    document.getElementById("allowance").value = emp.allowance;
    document.getElementById("joinDate").value = emp.joinDate;
    this.submitBtn.textContent = "Update Employee";
  }

  updateEmployee(id, updated) {
    this.employees = this.employees.map((e) => (e.id == id ? { ...e, ...updated } : e));
  }

  deleteEmployee(id) {
    if (confirm("Delete this employee?")) {
      this.employees = this.employees.filter((e) => e.id !== id);
      this.filteredEmployees = [...this.employees];
      this.save();
      this.render();
    }
  }

  searchEmployees() {
    const term = this.searchInput.value.toLowerCase();
    this.filteredEmployees = this.employees.filter(
      (e) =>
        e.name.toLowerCase().includes(term) ||
        e.position.toLowerCase().includes(term)
    );
    this.currentPage = 1;
    this.render();
  }

  sortEmployees() {
    const sortBy = this.sortSelect.value;
    if (sortBy === "name") this.filteredEmployees.sort((a, b) => a.name.localeCompare(b.name));
    else if (sortBy === "salary") this.filteredEmployees.sort((a, b) => a.salary - b.salary);
    else if (sortBy === "joinDate") this.filteredEmployees.sort((a, b) => new Date(b.joinDate) - new Date(a.joinDate));
    this.render();
  }

  save() {
    localStorage.setItem("employees", JSON.stringify(this.employees));
  }

  downloadPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.text("Employee Report", 80, 10);
    let y = 20;
    this.employees.forEach((e, i) => {
      doc.text(`${i + 1}. ${e.name} - ${e.position} | Salary: ${e.salary} | Allowance: ${e.allowance}`, 10, y);
      y += 8;
    });
    doc.save("employees.pdf");
  }

  downloadExcel() {
    const ws = XLSX.utils.json_to_sheet(this.employees);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Employees");
    XLSX.writeFile(wb, "employees.xlsx");
  }
}

const app = new EmployeeManager();
