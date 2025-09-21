<script setup>
import { ref, onMounted } from "vue";
import { getProjects } from "../services/api";

const projects = ref([])

onMounted( async () => {
    try {
        const res = await getProjects()
        console.log("API response:", res.data)
        projects.value = res.data.data ?? res.data
    }catch(error){
        console.error("Lỗi khi lấy danh sách dự án:", error)
        // Thêm log chi tiết
        if (error.response) {
            console.error("Response data:", error.response.data)
            console.error("Status:", error.response.status)
        } else if (error.request) {
            console.error("No response received:", error.request)
        } else {
            console.error("Error config:", error.config)
        }
    }
} )
</script>

<template>
<div>
    <h1>Danh sách dự án</h1>
    <ul>
        <li v-for="pro in projects" :key="pro.id">
            {{ pro.name }} - {{ pro.description }}
        </li>
    </ul>
</div>
</template>