import { ToDoList } from "./ToDoList";

export function MainContent({ active }) {
  return (
    <div className="main-content">
      {active === "todolist" && <ToDoList/>}
    </div>
  );
}