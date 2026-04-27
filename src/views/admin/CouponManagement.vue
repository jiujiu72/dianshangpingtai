<template>
  <div class="coupon-management">
    <div class="search-card">
      <el-form :model="searchForm" inline class="search-form">
        <el-form-item label="优惠券名称">
          <el-input
            v-model="searchForm.keyword"
            placeholder="请输入优惠券名称"
            clearable
            prefix-icon="Search"
          />
        </el-form-item>
        <el-form-item label="优惠券类型">
          <el-select v-model="searchForm.type" placeholder="全部类型" clearable>
            <el-option label="满减券" :value="1" />
            <el-option label="折扣券" :value="2" />
            <el-option label="无门槛券" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable>
            <el-option label="已发布" :value="1" />
            <el-option label="草稿" :value="0" />
            <el-option label="已下架" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="toolbar">
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>
        新增优惠券
      </el-button>
      <el-button type="danger" :disabled="selectedIds.length === 0" @click="handleBatchDelete">
        <el-icon><Delete /></el-icon>
        批量删除
      </el-button>
      <el-button type="warning" :disabled="selectedIds.length === 0" @click="handleBatchOffSale">
        <el-icon><CircleClose /></el-icon>
        批量下架
      </el-button>
    </div>

    <div class="table-card">
      <el-table
        :data="couponList"
        v-loading="loading"
        @selection-change="handleSelectionChange"
        border
        stripe
      >
        <el-table-column type="selection" width="50" align="center" />
        <el-table-column prop="id" label="ID" width="80" align="center" />
        <el-table-column prop="name" label="优惠券名称" min-width="180">
          <template #default="{ row }">
            <div class="coupon-name-cell">
              <span class="coupon-name">{{ row.name }}</span>
              <el-tag :type="getTypeTagType(row.type)" size="small" effect="light">
                {{ getTypeLabel(row.type) }}
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="discountAmount" label="优惠金额" width="120" align="center">
          <template #default="{ row }">
            <div class="discount-cell">
              <span class="discount-amount">
                {{ row.type === 2 ? `${row.discountAmount}折` : `¥${row.discountAmount}` }}
              </span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="minAmount" label="使用条件" width="120" align="center">
          <template #default="{ row }">
            <span v-if="row.minAmount > 0">满 ¥{{ row.minAmount }} 可用</span>
            <span v-else>无门槛</span>
          </template>
        </el-table-column>
        <el-table-column prop="totalCount" label="发放数量" width="100" align="center" />
        <el-table-column prop="claimedCount" label="已领取" width="80" align="center" />
        <el-table-column prop="remainingCount" label="剩余库存" width="80" align="center">
          <template #default="{ row }">
            <span :class="{ 'stock-low': row.remainingCount < 10 }">{{ row.remainingCount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="validityPeriod" label="有效期" min-width="200" align="center">
          <template #default="{ row }">
            <div class="validity-cell">
              <span>{{ row.startTime }}</span>
              <span class="validity-arrow">→</span>
              <span>{{ row.endTime }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)" effect="light">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleViewRecords(row)">
              <el-icon><View /></el-icon>
              领取记录
            </el-button>
            <el-button type="primary" link size="small" @click="handleEdit(row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button 
              :type="row.status === 1 ? 'warning' : 'success'" 
              link 
              size="small" 
              @click="handleToggleStatus(row)"
            >
              <el-icon v-if="row.status === 1"><CircleClose /></el-icon>
              <el-icon v-else><CircleCheck /></el-icon>
              {{ row.status === 1 ? '下架' : '发布' }}
            </el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.currentPage"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        class="pagination"
      />
    </div>

    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="700px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
      >
        <el-form-item label="优惠券名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入优惠券名称" maxlength="50" show-word-limit />
        </el-form-item>
        <el-form-item label="优惠券类型" prop="type">
          <el-radio-group v-model="form.type">
            <el-radio :value="1">满减券</el-radio>
            <el-radio :value="2">折扣券</el-radio>
            <el-radio :value="3">无门槛券</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="优惠金额" prop="discountAmount">
              <el-input-number
                v-model="form.discountAmount"
                :min="form.type === 2 ? 1 : 1"
                :max="form.type === 2 ? 10 : 10000"
                :precision="form.type === 2 ? 1 : 2"
                placeholder="请输入优惠金额"
                style="width: 100%"
              />
              <span class="form-hint">
                {{ form.type === 2 ? '注：折扣券填写折扣值（如8.5表示8.5折）' : '注：满减券/无门槛券填写金额（单位：元）' }}
              </span>
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="form.type === 1">
            <el-form-item label="最低消费" prop="minAmount">
              <el-input-number
                v-model="form.minAmount"
                :min="0"
                :precision="2"
                placeholder="请输入最低消费金额"
                style="width: 100%"
              />
              <span class="form-hint">注：满减券需要满足最低消费金额</span>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发放总数量" prop="totalCount">
              <el-input-number
                v-model="form.totalCount"
                :min="1"
                :max="100000"
                placeholder="请输入发放总数量"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="每人限领" prop="perUserLimit">
              <el-input-number
                v-model="form.perUserLimit"
                :min="1"
                :max="10"
                placeholder="每人最多领取数量"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="有效期" prop="validityPeriod">
          <el-date-picker
            v-model="form.validityPeriod"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="使用规则" prop="useRules">
          <el-input
            v-model="form.useRules"
            type="textarea"
            placeholder="请输入使用规则说明"
            :rows="3"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="发布状态">
          <el-radio-group v-model="form.status">
            <el-radio :value="0">保存为草稿</el-radio>
            <el-radio :value="1">立即发布</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="recordsDialogVisible"
      title="领取记录"
      width="800px"
    >
      <el-table
        :data="recordsList"
        v-loading="recordsLoading"
        border
        stripe
      >
        <el-table-column prop="id" label="ID" width="80" align="center" />
        <el-table-column prop="username" label="领取用户" width="120" align="center" />
        <el-table-column prop="claimTime" label="领取时间" width="180" align="center" />
        <el-table-column prop="status" label="使用状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getRecordStatusTagType(row.status)" effect="light">
              {{ getRecordStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="useTime" label="使用时间" width="180" align="center" />
        <el-table-column prop="orderId" label="关联订单" width="120" align="center" />
      </el-table>

      <el-pagination
        v-model:current-page="recordsPagination.currentPage"
        v-model:page-size="recordsPagination.pageSize"
        :total="recordsPagination.total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next"
        @size-change="handleRecordsSizeChange"
        @current-change="handleRecordsCurrentChange"
        class="pagination"
      />
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Search, 
  Refresh, 
  Plus, 
  Delete, 
  Edit, 
  View,
  CircleCheck, 
  CircleClose 
} from '@element-plus/icons-vue'
import couponApi from '../../api/coupon'

const loading = ref(false)
const submitLoading = ref(false)
const recordsLoading = ref(false)
const dialogVisible = ref(false)
const recordsDialogVisible = ref(false)
const isEdit = ref(false)
const selectedIds = ref([])
const currentCouponId = ref(null)

const searchForm = reactive({
  keyword: '',
  type: null,
  status: null
})

const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

const recordsPagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

const formRef = ref(null)

const form = reactive({
  id: null,
  name: '',
  type: 1,
  discountAmount: 0,
  minAmount: 0,
  totalCount: 100,
  perUserLimit: 1,
  validityPeriod: [],
  startTime: '',
  endTime: '',
  useRules: '',
  status: 1
})

const rules = reactive({
  name: [
    { required: true, message: '请输入优惠券名称', trigger: 'blur' },
    { min: 2, max: 50, message: '名称长度在2到50个字符', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择优惠券类型', trigger: 'change' }
  ],
  discountAmount: [
    { required: true, message: '请输入优惠金额', trigger: 'blur' }
  ],
  totalCount: [
    { required: true, message: '请输入发放总数量', trigger: 'blur' }
  ],
  validityPeriod: [
    { required: true, message: '请选择有效期', trigger: 'change' }
  ]
})

const mockCouponList = [
  {
    id: 1,
    name: '新人专享优惠券',
    type: 1,
    discountAmount: 50,
    minAmount: 200,
    totalCount: 1000,
    claimedCount: 856,
    remainingCount: 144,
    perUserLimit: 1,
    startTime: '2024-01-01',
    endTime: '2024-12-31',
    useRules: '仅限新用户使用，每人限领1张，不可与其他优惠叠加',
    status: 1,
    createTime: '2024-01-01 10:00:00'
  },
  {
    id: 2,
    name: '618大促8.5折券',
    type: 2,
    discountAmount: 8.5,
    minAmount: 0,
    totalCount: 5000,
    claimedCount: 4892,
    remainingCount: 108,
    perUserLimit: 2,
    startTime: '2024-06-01',
    endTime: '2024-06-20',
    useRules: '全场通用，可与满减活动叠加',
    status: 1,
    createTime: '2024-05-25 09:00:00'
  },
  {
    id: 3,
    name: '无门槛10元券',
    type: 3,
    discountAmount: 10,
    minAmount: 0,
    totalCount: 2000,
    claimedCount: 5,
    remainingCount: 1995,
    perUserLimit: 1,
    startTime: '2024-07-01',
    endTime: '2024-07-31',
    useRules: '无门槛使用，每人限领1张',
    status: 0,
    createTime: '2024-06-30 16:00:00'
  },
  {
    id: 4,
    name: '数码品类满减券',
    type: 1,
    discountAmount: 200,
    minAmount: 1000,
    totalCount: 500,
    claimedCount: 500,
    remainingCount: 0,
    perUserLimit: 1,
    startTime: '2024-05-01',
    endTime: '2024-05-31',
    useRules: '仅限数码家电品类使用',
    status: 2,
    createTime: '2024-04-28 14:00:00'
  }
]

const mockRecordsList = [
  {
    id: 1,
    username: 'user001',
    claimTime: '2024-01-15 10:30:00',
    status: 1,
    useTime: '2024-01-20 14:25:00',
    orderId: 'ORD202401200001'
  },
  {
    id: 2,
    username: 'user002',
    claimTime: '2024-01-16 09:15:00',
    status: 0,
    useTime: '-',
    orderId: '-'
  },
  {
    id: 3,
    username: 'user003',
    claimTime: '2024-01-17 16:45:00',
    status: 2,
    useTime: '-',
    orderId: '-'
  }
]

const couponList = ref([])
const recordsList = ref([])

const dialogTitle = computed(() => {
  return isEdit.value ? '编辑优惠券' : '新增优惠券'
})

const getTypeLabel = (type) => {
  const labels = { 1: '满减券', 2: '折扣券', 3: '无门槛券' }
  return labels[type] || '未知'
}

const getTypeTagType = (type) => {
  const types = { 1: 'danger', 2: 'warning', 3: 'success' }
  return types[type] || 'info'
}

const getStatusLabel = (status) => {
  const labels = { 0: '草稿', 1: '已发布', 2: '已下架' }
  return labels[status] || '未知'
}

const getStatusTagType = (status) => {
  const types = { 0: 'info', 1: 'success', 2: 'danger' }
  return types[status] || 'info'
}

const getRecordStatusLabel = (status) => {
  const labels = { 0: '未使用', 1: '已使用', 2: '已过期' }
  return labels[status] || '未知'
}

const getRecordStatusTagType = (status) => {
  const types = { 0: 'warning', 1: 'success', 2: 'info' }
  return types[status] || 'info'
}

const fetchCouponList = () => {
  loading.value = true
  
  setTimeout(() => {
    let filteredList = [...mockCouponList]
    
    if (searchForm.keyword) {
      filteredList = filteredList.filter(item => 
        item.name.includes(searchForm.keyword)
      )
    }
    
    if (searchForm.type !== null) {
      filteredList = filteredList.filter(item => 
        item.type === searchForm.type
      )
    }
    
    if (searchForm.status !== null) {
      filteredList = filteredList.filter(item => 
        item.status === searchForm.status
      )
    }
    
    const start = (pagination.currentPage - 1) * pagination.pageSize
    const end = start + pagination.pageSize
    
    couponList.value = filteredList.slice(start, end)
    pagination.total = filteredList.length
    loading.value = false
  }, 500)
}

const fetchRecordsList = () => {
  recordsLoading.value = true
  
  setTimeout(() => {
    const start = (recordsPagination.currentPage - 1) * recordsPagination.pageSize
    const end = start + recordsPagination.pageSize
    
    recordsList.value = mockRecordsList.slice(start, end)
    recordsPagination.total = mockRecordsList.length
    recordsLoading.value = false
  }, 500)
}

const handleSearch = () => {
  pagination.currentPage = 1
  fetchCouponList()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.type = null
  searchForm.status = null
  pagination.currentPage = 1
  fetchCouponList()
}

const handleSelectionChange = (selection) => {
  selectedIds.value = selection.map(item => item.id)
}

const handleSizeChange = (size) => {
  pagination.pageSize = size
  fetchCouponList()
}

const handleCurrentChange = (page) => {
  pagination.currentPage = page
  fetchCouponList()
}

const handleRecordsSizeChange = (size) => {
  recordsPagination.pageSize = size
  fetchRecordsList()
}

const handleRecordsCurrentChange = (page) => {
  recordsPagination.currentPage = page
  fetchRecordsList()
}

const handleAdd = () => {
  isEdit.value = false
  form.id = null
  form.name = ''
  form.type = 1
  form.discountAmount = 0
  form.minAmount = 0
  form.totalCount = 100
  form.perUserLimit = 1
  form.validityPeriod = []
  form.startTime = ''
  form.endTime = ''
  form.useRules = ''
  form.status = 1
  dialogVisible.value = true
}

const handleEdit = (row) => {
  isEdit.value = true
  form.id = row.id
  form.name = row.name
  form.type = row.type
  form.discountAmount = row.discountAmount
  form.minAmount = row.minAmount
  form.totalCount = row.totalCount
  form.perUserLimit = row.perUserLimit
  form.validityPeriod = [row.startTime, row.endTime]
  form.startTime = row.startTime
  form.endTime = row.endTime
  form.useRules = row.useRules
  form.status = row.status
  dialogVisible.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm(
    `确定要删除优惠券 "${row.name}" 吗？`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('删除成功')
    fetchCouponList()
  }).catch(() => {})
}

const handleBatchDelete = () => {
  ElMessageBox.confirm(
    `确定要删除选中的 ${selectedIds.value.length} 个优惠券吗？`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('批量删除成功')
    fetchCouponList()
  }).catch(() => {})
}

const handleBatchOffSale = () => {
  ElMessageBox.confirm(
    `确定要下架选中的 ${selectedIds.value.length} 个优惠券吗？`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('批量下架成功')
    fetchCouponList()
  }).catch(() => {})
}

const handleToggleStatus = (row) => {
  const action = row.status === 1 ? '下架' : '发布'
  ElMessageBox.confirm(
    `确定要${action}优惠券 "${row.name}" 吗？`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success(`${action}成功`)
    fetchCouponList()
  }).catch(() => {})
}

const handleViewRecords = (row) => {
  currentCouponId.value = row.id
  recordsPagination.currentPage = 1
  fetchRecordsList()
  recordsDialogVisible.value = true
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true
      
      setTimeout(() => {
        if (form.validityPeriod && form.validityPeriod.length === 2) {
          form.startTime = form.validityPeriod[0]
          form.endTime = form.validityPeriod[1]
        }
        
        if (isEdit.value) {
          ElMessage.success('更新成功')
        } else {
          ElMessage.success('创建成功')
        }
        submitLoading.value = false
        dialogVisible.value = false
        fetchCouponList()
      }, 500)
    }
  })
}

onMounted(() => {
  fetchCouponList()
})
</script>

<style scoped>
.coupon-management {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.search-card {
  background-color: var(--bg-white);
  border-radius: var(--border-radius-md);
  padding: 16px 24px;
  box-shadow: var(--shadow-light);
}

.search-form {
  flex-wrap: wrap;
}

.toolbar {
  display: flex;
  gap: 12px;
}

.table-card {
  background-color: var(--bg-white);
  border-radius: var(--border-radius-md);
  padding: 16px;
  box-shadow: var(--shadow-light);
}

.pagination {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

.coupon-name-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: flex-start;
}

.coupon-name {
  font-size: 14px;
  color: var(--text-primary);
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.discount-cell {
  display: flex;
  align-items: center;
  justify-content: center;
}

.discount-amount {
  font-size: 16px;
  font-weight: 600;
  color: var(--danger-color);
}

.validity-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 12px;
}

.validity-arrow {
  color: var(--text-secondary);
}

.stock-low {
  color: var(--danger-color);
  font-weight: 600;
}

.form-hint {
  font-size: 12px;
  color: var(--text-secondary);
  margin-top: 4px;
  display: block;
}
</style>
