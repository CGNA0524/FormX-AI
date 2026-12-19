from sqlalchemy import Column, Integer, String, Text, JSON
from sqlalchemy.orm import relationship
from app.database.session import Base

class Exercise(Base):
    __tablename__ = "exercises"

    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    thumbnail_url = Column(String, nullable=True)
    description = Column(Text, nullable=False)
    target_muscle_groups = Column(JSON, nullable=False)  # ["Quadriceps", "Glutes", "Hamstrings"]
    difficulty = Column(String, default="Beginner")       # Beginner, Intermediate, Advanced
    equipment = Column(String, default="Bodyweight")      # Bodyweight, Dumbbell, Mat
    instructions = Column(JSON, nullable=False)           # List of step strings
    starting_position = Column(Text, nullable=False)
    movement_phases = Column(JSON, nullable=False)        # List of phase descriptions
    common_mistakes = Column(JSON, nullable=False)        # List of mistake & correction objects
    relevant_landmarks = Column(JSON, nullable=False)     # E.g. ["hips", "knees", "ankles"]
    camera_positioning = Column(Text, nullable=False)     # Recommended distance & angle
    angle_criteria = Column(JSON, nullable=True)          # Minimum & optimal threshold criteria

    # Relationships
    plan_exercises = relationship("WorkoutPlanExercise", back_populates="exercise")
    session_exercises = relationship("SessionExercise", back_populates="exercise")
