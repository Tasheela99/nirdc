import { useState, useEffect, useContext, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
    Box,
    Button,
    TableCell,
    TableRow,
    Typography,
} from "@mui/material";
import { Plus, Search, Trash2 } from "lucide-react";
import adminApi from "../../../api/AdminApi.ts";
import { useAlert } from "../../../components/common/AlertContextScreen.tsx";
import UserContext from '../../../store/UserContext';
import AdminTable from "../../../components/admin/AdminTable";
import EditDirectorModal from "./EditDirectorModal";
import { Switch } from "@mui/material";

const ManageDirectorsScreen = () => {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [directors, setDirectors] = useState<any[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const { showAlert } = useAlert();
    const { userInfo } = useContext(UserContext);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [selectedDirector, setSelectedDirector] = useState<any>(null);

    const filteredDirectors = useMemo(() => {
        if (!searchQuery.trim()) return directors;
        const q = searchQuery.toLowerCase();
        return directors.filter((d: any) =>
            d?.userName?.toLowerCase().includes(q) ||
            d?.institution?.toLowerCase().includes(q) ||
            d?.email?.toLowerCase().includes(q)
        );
    }, [directors, searchQuery]);

    const fetchDirectors = async () => {
        setIsLoading(true);
        try {
            const response = (await adminApi.getAllDirectors()) as any;
            if (response.status === true) {
                setDirectors(response.data);
            } else {
                showAlert("Failed to fetch directors. Please try again.", "error");
            }
        } catch (error) {
            console.log(error);
            showAlert("Failed to fetch directors. Please try again.", "error");
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteDirector = async (director: any) => {
        if (!window.confirm(`Are you sure you want to delete director ${director.userName}?`)) return;
        try {
            setIsLoading(true);
            const adminPassword = prompt('Enter your password to confirm:');
            if (!adminPassword) {
                setIsLoading(false);
                showAlert('Password is required to delete director.', 'error');
                return;
            }
            const response = await adminApi.deleteUser(director._id, adminPassword);
            if (typeof response === 'object' && response !== null && 'status' in response) {
                if ((response as any).status) {
                    setDirectors(directors.filter((d: any) => d._id !== director._id));
                    showAlert('Director deleted successfully.', 'success');
                } else {
                    showAlert((response as any).message || 'Failed to delete director.', 'error');
                }
            } else {
                showAlert('Unexpected error occurred while deleting director.', 'error');
            }
        } catch (error) {
            console.log(error);
            showAlert('Failed to delete director. Please try again.', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const handleToggleStatus = async (director: any) => {
        try {
            const newStatus = !director.activeState;
            const response = await adminApi.updateUser(director._id, { activeState: newStatus });
            if (typeof response === 'object' && response !== null && 'status' in response && (response as any).status) {
                setDirectors(directors.map((d: any) => 
                    d._id === director._id ? { ...d, activeState: newStatus } : d
                ));
                showAlert(`Director status updated to ${newStatus ? 'Active' : 'Inactive'}.`, 'success');
            } else {
                showAlert('Failed to update status.', 'error');
            }
        } catch (error) {
            console.log(error);
            showAlert('Failed to update status.', 'error');
        }
    };

    const handleEditClick = (director: any) => {
        setSelectedDirector(director);
        setEditModalOpen(true);
    };

    const handleEditSuccess = () => {
        setEditModalOpen(false);
        fetchDirectors();
    };

    useEffect(() => {
        fetchDirectors();
    }, []);

    const canManage = userInfo?.role === 'SUPER_ADMIN' || userInfo?.role === 'ADMIN';

    return (
        <Box className="admin-page" sx={{ padding: 4 }}>
            {/* Header — matches News/Blog/Announcements pages */}
            <Box className="admin-page-heading" display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography component="h1" className="admin-page-title" variant="h4" sx={{ color: '#003893' }} fontWeight="bold">
                    Manage Directors
                </Typography>
                {canManage && (
                    <Button
                        variant="contained"
                        sx={{ backgroundColor: '#003893' }}
                        startIcon={<Plus size={18} />}
                        onClick={() => navigate("/admin/add-director")}
                    >
                        Add New Director
                    </Button>
                )}
            </Box>

            {/* Search Bar — matches News/Blog/Announcements pages */}
            <div className="relative mb-4">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                    type="text"
                    placeholder="Search by name, institution or email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#003893]/20 focus:border-[#003893] transition-all max-w-md"
                />
            </div>

            <AdminTable
                isLoading={isLoading}
                emptyMessage="No directors found."
                columns={[
                    { key: '#', label: '#', width: 50 },
                    { key: 'name', label: 'Director Name' },
                    { key: 'institution', label: 'Institution' },
                    { key: 'email', label: 'Email' },
                    { key: 'mobile', label: 'Mobile' },
                    { key: 'status', label: 'Status', align: 'center' as const },
                    ...(canManage ? [{ key: 'actions', label: 'Actions', align: 'center' as const, width: 100 }] : []),
                ]}
                rows={filteredDirectors.map((director: any, index: number) => (
                    <TableRow key={director._id ?? index} sx={{ '&:last-child td': { borderBottom: 0 }, bgcolor: 'white' }}>
                        <TableCell sx={{ color: '#6B7280', fontSize: '0.85rem' }}>{index + 1}</TableCell>
                        <TableCell sx={{ fontWeight: 500 }}>{director?.userName}</TableCell>
                        <TableCell sx={{ color: '#4B5563', fontSize: '0.85rem' }}>{director?.institution}</TableCell>
                        <TableCell sx={{ color: '#4B5563', fontSize: '0.85rem' }}>{director?.email}</TableCell>
                        <TableCell sx={{ color: '#4B5563', fontSize: '0.85rem' }}>{director?.mobile}</TableCell>
                        <TableCell align="center">
                            <Switch 
                                checked={director?.activeState || false} 
                                onChange={() => handleToggleStatus(director)} 
                                disabled={!canManage}
                                color="primary" 
                            />
                        </TableCell>
                        {canManage && (
                            <TableCell align="center">
                                <div className="flex items-center justify-center gap-2">
                                    <button
                                        onClick={() => handleEditClick(director)}
                                        className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                                        title="Edit"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                                    </button>
                                    <button
                                        onClick={() => handleDeleteDirector(director)}
                                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                                        title="Delete"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </TableCell>
                        )}
                    </TableRow>
                ))}
            />
            
            <EditDirectorModal 
                open={editModalOpen} 
                director={selectedDirector} 
                onClose={() => setEditModalOpen(false)} 
                onSuccess={handleEditSuccess} 
            />
        </Box>
    );
};

export default ManageDirectorsScreen;
