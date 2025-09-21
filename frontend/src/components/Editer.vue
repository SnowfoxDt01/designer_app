<script setup>
import { ref, onMounted } from "vue"
import * as fabric from "fabric"

const canvas = ref(null)
const savedJson = ref("")

onMounted(() => {
  // Khởi tạo canvas
  canvas.value = new fabric.Canvas("editor-canvas", {
    width: 800,
    height: 500,
    backgroundColor: "#fff",
  })
})

// 👉 Thêm text
function addText() {
  if (!canvas.value) return
  const text = new fabric.Textbox("New Text", {
    left: 100,
    top: 100,
    fontSize: 24,
    fill: "#333",
  })
  canvas.value.add(text)
  canvas.value.setActiveObject(text)
}

// 👉 Đổi màu text đang chọn
function changeColor() {
  if (!canvas.value) return
  const active = canvas.value.getActiveObject()
  if (active && active.type === "textbox") {
    active.set("fill", getRandomColor())
    canvas.value.renderAll()
  }
}

// 👉 Lưu canvas dưới dạng JSON
function saveDesign() {
  if (!canvas.value) return
  const json = JSON.stringify(canvas.value.toJSON())
  savedJson.value = json
  alert("Design saved!")
}

// Hàm random màu
function getRandomColor() {
  return "#" + Math.floor(Math.random() * 16777215).toString(16)
}
</script>

<template>
  <div class="editor">
    <h2>🎨 Simple Editor</h2>

    <!-- Toolbar -->
    <div class="toolbar">
      <button @click="addText">➕ Add Text</button>
      <button @click="changeColor">🎨 Change Color</button>
      <button @click="saveDesign">💾 Save</button>
    </div>

    <!-- Canvas -->
    <canvas id="editor-canvas"></canvas>

    <!-- Hiển thị JSON -->
    <div class="output">
      <h3>Saved JSON:</h3>
      <pre>{{ savedJson }}</pre>
    </div>
  </div>
</template>

<style scoped>
.editor {
  padding: 20px;
}
.toolbar {
  margin-bottom: 10px;
}
button {
  margin-right: 10px;
  padding: 6px 12px;
  border: 1px solid #ccc;
  background: #f9f9f9;
  cursor: pointer;
  border-radius: 4px;
}
button:hover {
  background: #eaeaea;
}
.output {
  margin-top: 20px;
  background: #f5f5f5;
  padding: 10px;
  border-radius: 4px;
}
</style>
