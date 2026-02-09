# Unused as of now


from langgraph.graph.ui import AnyUIMessage, ui_message_reducer, push_ui_message
from langchain.messages import AIMessage
import uuid


def plot_line_graph(
    x_values, y_values, title="Line Graph", x_label="X-Axis", y_label="Y-Axis"
):
    """
    Plots a line graph using the provided x and y values.

    Args:
        x_values (list): A list of x-axis values.
        y_values (list): A list of y-axis values.
        title (str): The title of the graph.
        x_label (str): The label for the x-axis.
        y_label (str): The label for the y-axis.
    """
    message = AIMessage(
        id=str(uuid.uuid4()),
        content=f"Plotting line graph with title '{title}'",
    )

    push_ui_message(
        name="LineGraph",
        props={
            "x_values": x_values,
            "y_values": y_values,
            "title": title,
            "x_label": x_label,
            "y_label": y_label,
        },
        message=message,
    )

    return {"messages": [message]}
