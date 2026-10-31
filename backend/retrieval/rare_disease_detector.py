import os


# These PDFs contain lists of rare diseases.
# They are not individual disease information sources.
# If retrieval identifies one of these PDFs,
# the system should not attempt to provide a diagnosis.

RARE_DISEASE_SOURCES = {

    "Rare Diseases Big List",

    "Rare Diseases Small List"

}


def is_rare_disease_source(source):

    if not source:
        return False


    # Get filename without extension

    filename = os.path.splitext(

        os.path.basename(source)

    )[0]


    return filename in RARE_DISEASE_SOURCES