export async function writeActivityLog(supabase, activity, description) {
  const { error } = await supabase.from("activity_logs").insert({
    user_name: "Administrator",
    role: "Admin",
    activity,
    description,
  });

  if (error) {
    console.error("Gagal menulis log aktivitas:", error.message);
  }
}
